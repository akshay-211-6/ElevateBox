import { User } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';

export interface AuthResponse {
  token: string;
  user: User;
}

export const authService = {
  async getSeededUsers(): Promise<User[]> {
    const res = await fetch(`${API_URL}/api/auth/users`, {
      headers: { 'Content-Type': 'application/json' },
    });
    if (!res.ok) {
      throw new Error('Failed to fetch seeded users');
    }
    const data = await res.json();
    return data.users;
  },

  async login(userId: string): Promise<AuthResponse> {
    const res = await fetch(`${API_URL}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ userId }),
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.message || 'Login failed');
    }

    const data = await res.json();
    if (data.token) {
      localStorage.setItem('auth_token', data.token);
    }
    return data;
  },

  async logout(): Promise<void> {
    const token = localStorage.getItem('auth_token');
    await fetch(`${API_URL}/api/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });
    localStorage.removeItem('auth_token');
  },

  async getCurrentUser(): Promise<User | null> {
    const token = localStorage.getItem('auth_token');
    const res = await fetch(`${API_URL}/api/me`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: 'include',
    });

    if (!res.ok) {
      localStorage.removeItem('auth_token');
      return null;
    }

    const data = await res.json();
    return data.user;
  },
};
