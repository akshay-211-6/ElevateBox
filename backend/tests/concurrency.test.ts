import request from 'supertest';
import app from '../src/app';

describe('Optimistic Locking & Concurrency Tests', () => {
  let aliceToken: string;

  beforeAll(async () => {
    const aliceRes = await request(app).post('/api/login').send({ email: 'alice@example.com' });
    aliceToken = aliceRes.body.token;
  });

  it('should successfully update document when expectedVersion matches current version and increment version', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Initial Title', body: 'Initial Body' });

    const docId = createRes.body.document.id;
    expect(createRes.body.document.version).toBe(1);

    const updateRes = await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Client A Title', expectedVersion: 1 });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.document.title).toBe('Client A Title');
    expect(updateRes.body.document.version).toBe(2);
  });

  it('should return 409 Conflict when update is submitted with stale expectedVersion', async () => {
    // 1. Create document -> version 1
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Base Title', body: 'Base Body' });

    const docId = createRes.body.document.id;

    // 2. Client A updates document -> version 2
    await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Client A Win Title', expectedVersion: 1 });

    // 3. Client B attempts update with stale expectedVersion 1
    const staleRes = await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Client B Stale Title', expectedVersion: 1 });

    expect(staleRes.status).toBe(409);
    expect(staleRes.body.message).toBe('This document has been modified by another user. Refresh and try again.');

    // 4. Verify document content was NOT overwritten
    const checkRes = await request(app)
      .get(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(checkRes.body.document.title).toBe('Client A Win Title');
    expect(checkRes.body.document.version).toBe(2);
  });

  it('should return 409 Conflict when workflow action is submitted with stale expectedVersion', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Stale Workflow Doc', body: 'Body' });

    const docId = createRes.body.document.id;

    // First update -> version becomes 2
    await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Updated Doc Title', expectedVersion: 1 });

    // Submit action with stale version 1
    const submitRes = await request(app)
      .post('/api/submit')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ documentId: docId, expectedVersion: 1 });

    expect(submitRes.status).toBe(409);
    expect(submitRes.body.message).toBe('This document has been modified by another user. Refresh and try again.');
  });
});
