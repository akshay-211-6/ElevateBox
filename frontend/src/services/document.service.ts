import { Document, AuditLog } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

function getAuthHeaders(): Record<string, string> {
  const token = localStorage.getItem('auth_token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

export const documentService = {
  async getDocuments(): Promise<Document[]> {
    const res = await fetch(`${API_URL}/api/documents`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch documents');
    }
    const data = await res.json();
    return data.documents;
  },

  async getDocumentById(id: string): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch document');
    }
    const data = await res.json();
    return data.document;
  },

  async getDocumentHistory(id: string): Promise<AuditLog[]> {
    const res = await fetch(`${API_URL}/api/documents/${id}/history`, {
      method: 'GET',
      headers: getAuthHeaders(),
      credentials: 'include',
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to fetch document history');
    }
    const data = await res.json();
    return data.history;
  },

  async createDocument(data: { title: string; body: string }): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to create document');
    }
    const result = await res.json();
    return result.document;
  },

  async updateDocument(
    id: string,
    data: { title?: string; body?: string; expectedVersion?: number }
  ): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to update document');
    }
    const result = await res.json();
    return result.document;
  },

  // Workflow actions with expectedVersion for optimistic locking
  async submitDocument(id: string, expectedVersion?: number): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}/submit`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ expectedVersion }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to submit document');
    }
    const data = await res.json();
    return data.document;
  },

  async approveDocument(id: string, expectedVersion?: number): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}/approve`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ expectedVersion }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to approve document');
    }
    const data = await res.json();
    return data.document;
  },

  async rejectDocument(id: string, expectedVersion?: number): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}/reject`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ expectedVersion }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to reject document');
    }
    const data = await res.json();
    return data.document;
  },

  async publishDocument(id: string, expectedVersion?: number): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}/publish`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ expectedVersion }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to publish document');
    }
    const data = await res.json();
    return data.document;
  },

  async archiveDocument(id: string, expectedVersion?: number): Promise<Document> {
    const res = await fetch(`${API_URL}/api/documents/${id}/archive`, {
      method: 'POST',
      headers: getAuthHeaders(),
      credentials: 'include',
      body: JSON.stringify({ expectedVersion }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.message || 'Failed to archive document');
    }
    const data = await res.json();
    return data.document;
  },
};
