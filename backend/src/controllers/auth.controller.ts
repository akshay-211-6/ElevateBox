import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { signToken } from '../utils/jwt';
import { AuthRequest, Role } from '../types';

/**
 * GET /api/auth/users
 * Returns list of seeded users for frontend account selection dropdown.
 */
export async function getSeededUsers(_req: Request, res: Response): Promise<void> {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
      },
      orderBy: {
        name: 'asc',
      },
    });

    res.json({ users });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch seeded users' });
  }
}

/**
 * POST /api/auth/login
 * Body: { userId: string } or { email: string }
 */
export async function login(req: Request, res: Response): Promise<void> {
  try {
    const { userId, email } = req.body;

    if (!userId && !email) {
      res.status(400).json({ message: 'Please select a seeded user (userId or email required)' });
      return;
    }

    const user = await prisma.user.findFirst({
      where: userId ? { id: userId } : { email },
    });

    if (!user) {
      res.status(404).json({ message: 'Seeded user not found' });
      return;
    }

    const userRole = user.role as Role;
    const token = signToken({
      userId: user.id,
      email: user.email,
      role: userRole,
    });

    // Set HTTP-only cookie
    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000, // 1 day
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: userRole,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
}

/**
 * POST /api/auth/logout
 */
export async function logout(_req: Request, res: Response): Promise<void> {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
}

/**
 * GET /api/auth/me
 * Returns current authenticated user.
 */
export async function getCurrentUser(req: AuthRequest, res: Response): Promise<void> {
  if (!req.user) {
    res.status(401).json({ message: 'Not authenticated' });
    return;
  }

  res.json({ user: req.user });
}
