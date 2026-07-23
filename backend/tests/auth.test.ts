import request from 'supertest';
import app from '../src/app';

describe('Authentication API Tests', () => {
  it('should successfully log in as seeded user Alice (author)', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ email: 'alice@example.com' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toEqual({
      id: expect.any(String),
      name: 'Alice',
      email: 'alice@example.com',
      role: 'author',
    });
  });

  it('should successfully log in as seeded user Bob (reviewer)', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ email: 'bob@example.com' });

    expect(res.status).toBe(200);
    expect(res.body.user.role).toBe('reviewer');
  });

  it('should return current user profile via GET /api/me when authenticated', async () => {
    const loginRes = await request(app)
      .post('/api/login')
      .send({ email: 'alice@example.com' });

    const token = loginRes.body.token;

    const meRes = await request(app)
      .get('/api/me')
      .set('Authorization', `Bearer ${token}`);

    expect(meRes.status).toBe(200);
    expect(meRes.body.user.email).toBe('alice@example.com');
  });

  it('should return 401 Unauthorized when accessing GET /api/me without token', async () => {
    const res = await request(app).get('/api/me');
    expect(res.status).toBe(401);
    expect(res.body.message).toBe('Authentication required');
  });

  it('should return 401 Unauthorized for invalid JWT token', async () => {
    const res = await request(app)
      .get('/api/me')
      .set('Authorization', 'Bearer invalid-token-string');

    expect(res.status).toBe(401);
  });
});
