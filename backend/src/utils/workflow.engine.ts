import { Role } from '../types';

export type DocumentStatus = 'Draft' | 'Submitted' | 'Approved' | 'Rejected' | 'Published' | 'Archived';
export type WorkflowAction = 'SUBMIT' | 'APPROVE' | 'REJECT' | 'PUBLISH' | 'ARCHIVE';

interface TransitionRule {
  allowedFrom: DocumentStatus[];
  targetStatus: DocumentStatus;
  allowedRoles: Role[];
  requiresOwnership?: boolean;
  disallowOwnership?: boolean;
}

export const WORKFLOW_RULES: Record<WorkflowAction, TransitionRule> = {
  SUBMIT: {
    allowedFrom: ['Draft'],
    targetStatus: 'Submitted',
    allowedRoles: ['author', 'admin'],
    requiresOwnership: true,
  },
  APPROVE: {
    allowedFrom: ['Submitted'],
    targetStatus: 'Approved',
    allowedRoles: ['reviewer', 'admin'],
    disallowOwnership: true,
  },
  REJECT: {
    allowedFrom: ['Submitted'],
    targetStatus: 'Rejected',
    allowedRoles: ['reviewer', 'admin'],
    disallowOwnership: true,
  },
  PUBLISH: {
    allowedFrom: ['Approved'],
    targetStatus: 'Published',
    allowedRoles: ['reviewer', 'admin'],
  },
  ARCHIVE: {
    allowedFrom: ['Draft', 'Submitted', 'Approved', 'Published'],
    targetStatus: 'Archived',
    allowedRoles: ['admin'],
  },
};

/**
 * Validates a workflow state transition against the state machine, role permissions, and ownership.
 * Returns the target status if valid, or throws an error with HTTP status code.
 */
export function validateStateTransition(
  currentStatus: string,
  action: WorkflowAction,
  userRole: Role,
  userId: string,
  authorId: string
): DocumentStatus {
  const rule = WORKFLOW_RULES[action];

  if (!rule) {
    const error: any = new Error(`Invalid workflow action '${action}'`);
    error.statusCode = 400;
    throw error;
  }

  // 1. Validate starting state
  if (!rule.allowedFrom.includes(currentStatus as DocumentStatus)) {
    const error: any = new Error(
      `Invalid state transition: Cannot perform action '${action}' on a document with status '${currentStatus}'. Allowed starting status(es): [${rule.allowedFrom.join(', ')}].`
    );
    error.statusCode = 400;
    throw error;
  }

  // 2. Validate role authorization
  if (!rule.allowedRoles.includes(userRole)) {
    const error: any = new Error(
      `Forbidden: Role '${userRole}' is not authorized to perform action '${action}'. Required role(s): [${rule.allowedRoles.join(', ')}].`
    );
    error.statusCode = 403;
    throw error;
  }

  const isOwner = userId === authorId;

  // 3. Ownership checks
  if (rule.requiresOwnership && userRole === 'author' && !isOwner) {
    const error: any = new Error(`Forbidden: Authors can only perform action '${action}' on their own documents`);
    error.statusCode = 403;
    throw error;
  }

  if (rule.disallowOwnership && isOwner) {
    const error: any = new Error(`Forbidden: Users cannot perform action '${action}' on their own documents`);
    error.statusCode = 403;
    throw error;
  }

  return rule.targetStatus;
}
