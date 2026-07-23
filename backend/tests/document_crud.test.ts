import request from 'supertest';
import app from '../src/app';

describe('Document CRUD & Validation Tests', () => {
  let aliceToken: string;
  let bobToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    const aliceRes = await request(app).post('/api/login').send({ email: 'alice@example.com' });
    aliceToken = aliceRes.body.token;

    const bobRes = await request(app).post('/api/login').send({ email: 'bob@example.com' });
    bobToken = bobRes.body.token;

    const viewerRes = await request(app).post('/api/login').send({ email: 'viewer@example.com' });
    viewerToken = viewerRes.body.token;
  });

  it('should allow Author (Alice) to create a document with status Draft and version 1', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'CRUD Spec Title', body: 'CRUD Body content' });

    expect(res.status).toBe(201);
    expect(res.body.document).toMatchObject({
      title: 'CRUD Spec Title',
      body: 'CRUD Body content',
      status: 'Draft',
      version: 1,
      author: {
        email: 'alice@example.com',
      },
    });
  });

  it('should reject document creation by Reviewer (Bob) with 403 Forbidden', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ title: 'Unauthorized Creation', body: 'Body' });

    expect(res.status).toBe(403);
    expect(res.body.message).toContain('Forbidden');
  });

  it('should reject document creation with empty title (400 Bad Request)', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: '   ', body: 'Valid Body' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Title cannot be empty');
  });

  it('should reject document creation with empty body (400 Bad Request)', async () => {
    const res = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Valid Title', body: '' });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe('Body cannot be empty');
  });

  it('should allow Owner (Alice) to edit her Draft document', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Original Title', body: 'Original Content' });

    const docId = createRes.body.document.id;

    const editRes = await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Updated Title', body: 'Updated Content', expectedVersion: 1 });

    expect(editRes.status).toBe(200);
    expect(editRes.body.document.title).toBe('Updated Title');
    expect(editRes.body.document.version).toBe(2);
  });

  it('should reject edit attempt by non-owner with 403 Forbidden', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Alice Private Doc', body: 'Private Content' });

    const docId = createRes.body.document.id;

    const editRes = await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ title: 'Bob Hijack Title', expectedVersion: 1 });

    expect(editRes.status).toBe(403);
    expect(editRes.body.message).toBe('Forbidden: Only the author can edit this document');
  });
});
