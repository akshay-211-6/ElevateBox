import request from 'supertest';
import app from '../src/app';

describe('Transactional Audit Logging Tests', () => {
  let aliceToken: string;
  let bobToken: string;
  let adminToken: string;

  beforeAll(async () => {
    const aliceRes = await request(app).post('/api/login').send({ email: 'alice@example.com' });
    aliceToken = aliceRes.body.token;

    const bobRes = await request(app).post('/api/login').send({ email: 'bob@example.com' });
    bobToken = bobRes.body.token;

    const adminRes = await request(app).post('/api/login').send({ email: 'admin@example.com' });
    adminToken = adminRes.body.token;
  });

  it('should generate audit trail entries for Created, Edited, Submitted, and Approved actions', async () => {
    // 1. Create document (Alice - Author)
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Audit Test Title', body: 'Initial Body' });

    const docId = createRes.body.document.id;

    // 2. Edit document (Alice - Author)
    await request(app)
      .put(`/api/documents/${docId}`)
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Audit Test Title Updated', expectedVersion: 1 });

    // 3. Submit document (Alice - Author)
    await request(app)
      .post('/api/submit')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ documentId: docId, expectedVersion: 2 });

    // 4. Approve document (Bob - Reviewer)
    await request(app)
      .post('/api/approve')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ documentId: docId, expectedVersion: 3 });

    // 5. Fetch audit history via GET /api/documents/:id/history
    const historyRes = await request(app)
      .get(`/api/documents/${docId}/history`)
      .set('Authorization', `Bearer ${aliceToken}`);

    expect(historyRes.status).toBe(200);
    const history = historyRes.body.history;
    expect(history.length).toBe(4);

    expect(history[0].action).toBe('Created');
    expect(history[0].actor.email).toBe('alice@example.com');

    expect(history[1].action).toBe('Edited');
    expect(history[1].actor.email).toBe('alice@example.com');

    expect(history[2].action).toBe('Submitted');
    expect(history[2].oldStatus).toBe('Draft');
    expect(history[2].newStatus).toBe('Submitted');

    expect(history[3].action).toBe('Approved');
    expect(history[3].actor.email).toBe('bob@example.com');
    expect(history[3].oldStatus).toBe('Submitted');
    expect(history[3].newStatus).toBe('Approved');
  });
});
