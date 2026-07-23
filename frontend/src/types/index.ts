export type Role = 'author' | 'reviewer' | 'admin' | 'viewer';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface Document {
  id: string;
  title: string;
  body: string;
  status: string;
  authorId: string;
  version: number;
  createdAt: string;
  updatedAt: string;
  author?: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
}

export interface AuditLog {
  id: string;
  documentId: string;
  actorId: string;
  action: string;
  oldStatus?: string | null;
  newStatus?: string | null;
  comment?: string | null;
  createdAt: string;
  actor?: {
    id: string;
    name: string;
    email: string;
    role: Role;
  };
}
