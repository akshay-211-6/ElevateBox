# ElevateBox - Production Document Management & Audit System

A production-quality, enterprise-grade document management application featuring role-based authorization, a centralized workflow state machine, transactional audit logging, and optimistic concurrency control.

---

## Tech Stack

### Frontend
- **Framework**: React 18 + TypeScript
- **Build Tool**: Vite
- **Styling**: Plain CSS (Custom Design System with CSS variables and modern dark aesthetics)
- **State Management**: React Context (`AuthContext`)

### Backend
- **Runtime**: Node.js + Express + TypeScript
- **ORM**: Prisma ORM
- **Database**: SQLite (configurable to PostgreSQL via `.env`)
- **Authentication**: Seeded JWT with HTTP-only Cookies & Bearer Token fallback
- **Testing**: Jest + Supertest (100% pass rate across 19 integration tests)

---

## Project Structure

```
.
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma       # Database models (User, Document, AuditLog)
│   │   └── seed.ts             # Seeding script for Alice, Bob, Admin, Viewer
│   ├── src/
│   │   ├── config/             # Environment variables configuration
│   │   ├── controllers/        # Express request controllers (Auth, Documents)
│   │   ├── middleware/         # Auth & role-based access control middleware
│   │   ├── prisma/             # Singleton Prisma client instance
│   │   ├── repositories/       # Prisma data access repositories
│   │   ├── routes/             # Express API routes (Auth, Documents, Workflow)
│   │   ├── services/           # Business logic & transactional operations
│   │   ├── types/              # TypeScript interfaces and type definitions
│   │   ├── utils/              # JWT helpers & Centralized Workflow State Machine
│   │   ├── validators/         # Input validation helpers
│   │   ├── app.ts              # Express application setup
│   │   └── server.ts           # Server listener entry point
│   ├── tests/                  # Integration test suites (Auth, CRUD, Workflow, Audit, Concurrency)
│   ├── jest.config.ts          # Jest configuration
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/         # Button, Badge, Card, Modal, ConfirmModal, Spinner, ErrorMessage
│   │   │   ├── AuditHistoryModal.tsx  # Document timeline history modal
│   │   │   ├── DocumentModal.tsx      # Create/Edit document modal dialog
│   │   │   ├── DocumentTable.tsx      # Interactive documents data table
│   │   │   ├── Navbar.tsx             # Role-filtered navigation header
│   │   │   └── ProtectedRoute.tsx     # Route protection guard
│   │   ├── contexts/           # AuthContext provider & useAuth hook
│   │   ├── pages/              # LoginPage, DashboardPage, MyDocumentsPage, ReviewerQueuePage, PublishedDocumentsPage
│   │   ├── services/           # Reusable API client services (Auth, Document)
│   │   ├── styles/             # Plain CSS styling & design system
│   │   ├── types/              # Frontend TypeScript interfaces
│   │   ├── App.tsx             # Root application orchestrator & tab routing
│   │   └── main.tsx            # React DOM entry point
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
│
├── README.md                   # Complete system documentation
├── DESIGN.md                   # Architectural design & system invariant answers
└── walkthrough.md              # Phase-by-phase implementation summary
```

---

## Setup & Installation Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm (v9+ recommended)

### 1. Backend Installation & Database Migration

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Push database schema & generate Prisma client
npx prisma db push

# Seed database users (Alice, Bob, Admin, Viewer)
npx prisma db seed
```

### 2. Frontend Installation

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install
```

---

## Running the Application

### Start Backend Server

```bash
cd backend
npm run dev
```
*The backend server will run at `http://localhost:4000`.*

### Start Frontend Application

```bash
cd frontend
npm run dev
```
*The frontend application will run at `http://localhost:5173`.*

---

## Seeded Users

Authentication is passwordless. Users select a seeded account on the login page:

| Name | Email | Role | Access Permissions |
| :--- | :--- | :--- | :--- |
| **Alice** | `alice@example.com` | `author` | Create Drafts, Edit & Submit own Drafts/Rejections. |
| **Bob** | `bob@example.com` | `reviewer` | Review `Submitted` queue, Approve/Reject (disallow self-approval), Publish `Approved`. |
| **Admin** | `admin@example.com` | `admin` | Full system access, Publish `Approved` documents, Archive any document. |
| **Viewer** | `viewer@example.com` | `viewer` | Read-only access to `Published` documents. |

---

## Running Tests

Execute the backend integration test suite covering Authentication, Roles & Permissions, Ownership, State Machine Transitions, Transactional Audit Logging, and Optimistic Concurrency Control:

```bash
cd backend
npm test
```

*Expected output: All 5 test suites and 19 tests passing.*

---

## API Documentation

### Authentication Endpoints

- `GET /api/auth/users`: List seeded users for account selection.
- `POST /api/login`: Login with `{ email }` or `{ userId }`. Returns JWT token and sets HTTP-only cookie.
- `POST /api/logout`: Clear authentication session.
- `GET /api/me`: Get current authenticated user profile.

### Document Endpoints

- `GET /api/documents`: List accessible documents (filtered by role).
- `GET /api/documents/:id`: Get document details.
- `GET /api/documents/:id/history`: Get full, immutable audit log timeline for a document.
- `POST /api/documents`: Create new document (Requires `author` or `admin` role).
- `PUT /api/documents/:id`: Update title/body of owned `Draft`/`Rejected` document. Requires `expectedVersion`.

### Workflow Action Endpoints

- `POST /api/submit` or `POST /api/documents/:id/submit`: Transition `Draft -> Submitted`. Requires owner.
- `POST /api/approve` or `POST /api/documents/:id/approve`: Transition `Submitted -> Approved`. Requires `reviewer`/`admin` (Self-approval disallowed).
- `POST /api/reject` or `POST /api/documents/:id/reject`: Transition `Submitted -> Rejected`. Requires `reviewer`/`admin` (Self-rejection disallowed).
- `POST /api/publish` or `POST /api/documents/:id/publish`: Transition `Approved -> Published`. Requires `reviewer`/`admin`.
- `POST /api/archive` or `POST /api/documents/:id/archive`: Transition `* -> Archived`. Requires `admin`.

---

## User Interface Flow

```
[ Login Page ]
      │
      ▼ (Select Seeded User)
[ Authenticated Dashboard ]
      │
      ├── Authors    ──> Create Drafts / Edit Own / Submit
      ├── Reviewers  ──> Review Queue / Approve / Reject / Publish
      ├── Admins     ──> Full Access / Publish / Archive
      └── Viewers    ──> Read-Only Published Documents
      │
      ▼
[ Audit History Timeline Modal ] (Immutably records every state change)
```
