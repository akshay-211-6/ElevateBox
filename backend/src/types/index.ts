import { Request } from 'express';

export type Role = 'author' | 'reviewer' | 'admin' | 'viewer';

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: UserDTO;
}

export interface DocumentDTO {
  id: string;
  title: string;
  body: string;
  status: string;
  authorId: string;
  version: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLogDTO {
  id: string;
  documentId: string;
  actorId: string;
  action: string;
  oldStatus?: string | null;
  newStatus?: string | null;
  comment?: string | null;
  createdAt: Date;
}
