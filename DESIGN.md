# ElevateBox System Architecture & Design Specification

This document details the architectural principles, invariants, security enforcement, transactional guarantees, and concurrency controls designed for the ElevateBox Document Management & Workflow System.

---

## 1. What are the System Invariants?

System invariants are absolute rules that remain true across all valid states and operations in the application.

1. **State Machine Invariant**: Every document state transition MUST strictly conform to the centralized transition table (`Draft -> Submitted -> Approved -> Published`, `Submitted -> Rejected -> Draft`, and `* -> Archived`). Invalid transitions are strictly rejected.
2. **Atomic Audit Invariant**: A document state or content mutation CANNOT exist without a corresponding `AuditLog` entry, and an `AuditLog` entry CANNOT exist without a document mutation. Both operations occur atomically within a single database transaction.
3. **Audit History Immutability Invariant**: Audit log records are append-only. Once written inside a transaction, an audit log can never be edited, updated, or deleted.
4. **Self-Approval Prohibition Invariant**: A user CANNOT approve or reject a document they authored, regardless of their assigned role (e.g. even if the author is a `reviewer` or `admin`).
5. **Ownership Modification Invariant**: Only the original author (`authorId === user.id`) can edit or submit a document, and edits are restricted to documents in `Draft` or `Rejected` states.
6. **Viewer Isolation Invariant**: Users with the `viewer` role can ONLY read documents with status `Published`.
7. **Monotonic Version Invariant**: Every successful mutation increments the document `version` counter by exactly 1. Outdated version requests are rejected with `HTTP 409 Conflict`.

---

## 2. How are Permissions Enforced?

Permissions are enforced using a **Multi-Dimensional Authorization Matrix** evaluated on every request at the backend service layer:

$$\text{Authorization} = f(\text{User Identity}, \text{Assigned Role}, \text{Document Ownership}, \text{Current Document State})$$

- **Authentication Layer**: `authenticateUser` middleware verifies JWT signatures from headers/cookies, populating `req.user` with `{ id, name, email, role }`.
- **Role Verification**: `requireRole(...allowedRoles)` middleware checks whether `req.user.role` is in the allowed whitelist.
- **Service Layer Authorization**: The service layer (`document.service.ts`) executes fine-grained ownership and state checks:
  - **Ownership Check**: Compares `req.user.id` against `document.authorId`.
  - **Self-Approval Check**: Verifies `req.user.id !== document.authorId` for `APPROVE` and `REJECT` workflow actions.
  - **Read Filtering**: For `viewer` roles, queries automatically apply `{ status: 'Published' }` filters.
- **Frontend UI Defense-in-Depth**: The frontend mirrors these backend rules by hiding or disabling buttons for unauthorized actions. However, the backend **never trusts the frontend** and independently re-evaluates all rules.

---

## 3. Why is the Database the Source of Truth?

In enterprise document workflows, application memory and frontend client states are volatile and susceptible to tampering, network lag, and stale caches.

- **Centralized State Integrity**: The database (`dev.db` via Prisma) holds the single authoritative state for user accounts, document statuses, version counters, and audit trails.
- **Bypassing UI Tampering**: A malicious actor modifying client-side JavaScript or crafting raw HTTP requests cannot bypass database constraints or server-side authorization checks.
- **ACID Guarantee**: Database transactions ensure that state checks, document updates, and audit creations execute atomically with strict Isolation and Durability.

---

## 4. How do Transactions Work?

All document mutations (`createDocument`, `updateDocument`, `performWorkflowAction`) are wrapped inside **Prisma Interactive Transactions** (`prisma.$transaction(async (tx) => { ... })`):

```ts
return prisma.$transaction(async (tx) => {
  // 1. Fetch current document state within transaction client (tx)
  const doc = await documentRepository.findById(id, tx);

  // 2. Validate version, state transitions, and ownership rules
  const targetStatus = validateStateTransition(doc.status, action, user.role, user.id, doc.authorId);

  // 3. Update document state & auto-increment version
  const updatedDoc = await documentRepository.update(id, { status: targetStatus }, tx, true);

  // 4. Create immutable audit log record
  await documentRepository.createAuditLog({ documentId: id, actorId: user.id, action: actionName, ... }, tx);

  // 5. Commit transaction & return updated document
  return updatedDoc;
});
```

If any step in the transaction fails (e.g. database error, state transition rule violation, or version mismatch), Prisma automatically **rolls back the entire transaction**, leaving the database in its exact pre-request state.

---

## 5. How does Optimistic Concurrency Control Work?

Optimistic Concurrency Control (OCC) prevents race conditions and overwriting concurrent edits without requiring expensive database table locks:

1. **Version Tracking**: Every document has an integer `version` field starting at `1`.
2. **Client Expectation**: When a client requests a document update or workflow action, it includes `expectedVersion` in the request payload.
3. **Server Verification**: Inside the database transaction, the server compares:
   $$\text{expectedVersion} \stackrel{?}{=} \text{currentVersion}$$
4. **Conflict Handling**:
   - If `expectedVersion !== currentVersion`, the backend aborts the transaction and returns **`HTTP 409 Conflict`** with message:
     > *"This document has been modified by another user. Refresh and try again."*
   - If versions match, the server performs the update and increments the version: `version = currentVersion + 1`.

---

## 6. How is Audit Consistency Guaranteed?

Audit consistency is guaranteed through **Transactional Atomicity** and **Schema Immutability**:

- **Atomicity**: The audit log record is created in the exact same database transaction as the document modification. A document change cannot be committed without its audit log.
- **Append-Only Operations**: The `AuditLog` repository only exposes `create` and `findMany` methods. No `update` or `delete` queries exist for audit logs.
- **Actor Attributions**: Every audit log captures `actorId`, `oldStatus`, `newStatus`, `action`, `comment`, and exact server timestamp `createdAt`.

---

## 7. Failure Cases Considered

1. **Stale Concurrent Edits**: Handled by Optimistic Concurrency Control returning `409 Conflict`.
2. **Self-Approval Exploits**: Handled by backend validation checking `userId !== authorId` returning `403 Forbidden`.
3. **Unauthorized Viewer Access**: Handled by database read query filtering returning `403 Forbidden` for non-published documents.
4. **Invalid State Jumps**: Handled by the centralized state machine returning `400 Bad Request`.
5. **Partial Failure / Network Interruption**: Handled by `prisma.$transaction` rollback.
6. **Empty Title/Body Input**: Handled by server-side input validation returning `400 Bad Request`.

---

## 8. Tradeoffs

| Choice | Advantage | Tradeoff |
| :--- | :--- | :--- |
| **SQLite (Default)** | Zero-configuration, file-based database ideal for local evaluation. | Single-writer limitation; production scale prefers PostgreSQL. |
| **Optimistic Locking** | High read performance, no database locking bottlenecks. | Retries required on the client side when conflicts occur. |
| **JWT with Cookies & Header Fallback** | Supports both browser HTTP-only cookies and REST API Bearer tokens. | Token revocation requires short expiration times or a blacklist. |

---

## 9. Future Production Improvements

1. **Database Migration to PostgreSQL**: Switch datasource provider to PostgreSQL for production horizontal scale.
2. **Rich Text Editing & Attachments**: Add Markdown / HTML editor support and file attachment storage.
3. **Role & Group Management UI**: Add administrative interface to manage custom roles and permission groups dynamically.
4. **Real-Time Notifications**: Integrate WebSockets / Server-Sent Events (SSE) to notify authors when their document is approved, rejected, or published in real time.
