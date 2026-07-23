import { prisma } from '../prisma/client';
import { Prisma } from '@prisma/client';

export class DocumentRepository {
  private getClient(tx?: Prisma.TransactionClient) {
    return tx || prisma;
  }

  async findAll(where?: Prisma.DocumentWhereInput) {
    return prisma.document.findMany({
      where,
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findById(id: string, tx?: Prisma.TransactionClient) {
    const client = this.getClient(tx);
    return client.document.findUnique({
      where: { id },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async create(data: { title: string; body: string; authorId: string; status?: string }, tx?: Prisma.TransactionClient) {
    const client = this.getClient(tx);
    return client.document.create({
      data: {
        title: data.title,
        body: data.body,
        authorId: data.authorId,
        status: data.status || 'Draft',
        version: 1,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async update(
    id: string,
    data: { title?: string; body?: string; status?: string },
    tx?: Prisma.TransactionClient,
    incrementVersion: boolean = true
  ) {
    const client = this.getClient(tx);
    return client.document.update({
      where: { id },
      data: {
        ...data,
        ...(incrementVersion ? { version: { increment: 1 } } : {}),
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async createAuditLog(
    data: {
      documentId: string;
      actorId: string;
      action: string;
      oldStatus?: string | null;
      newStatus?: string | null;
      comment?: string | null;
    },
    tx?: Prisma.TransactionClient
  ) {
    const client = this.getClient(tx);
    return client.auditLog.create({
      data: {
        documentId: data.documentId,
        actorId: data.actorId,
        action: data.action,
        oldStatus: data.oldStatus || null,
        newStatus: data.newStatus || null,
        comment: data.comment || null,
      },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });
  }

  async getAuditLogsByDocumentId(documentId: string) {
    return prisma.auditLog.findMany({
      where: { documentId },
      include: {
        actor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }
}

export const documentRepository = new DocumentRepository();
