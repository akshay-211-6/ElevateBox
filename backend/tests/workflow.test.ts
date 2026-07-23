import request from 'supertest';
import app from '../src/app';

describe('Centralized Workflow Engine & Permissions Tests', () => {
  let aliceToken: string;
  let bobToken: string;
  let adminToken: string;
  let viewerToken: string;

  beforeAll(async () => {
    const aliceRes = await request(app).post('/api/login').send({ email: 'alice@example.com' });
    aliceToken = aliceRes.body.token;

    const bobRes = await request(app).post('/api/login').send({ email: 'bob@example.com' });
    bobToken = bobRes.body.token;

    const adminRes = await request(app).post('/api/login').send({ email: 'admin@example.com' });
    adminToken = adminRes.body.token;

    const viewerRes = await request(app).post('/api/login').send({ email: 'viewer@example.com' });
    viewerToken = viewerRes.body.token;
  });

  it('should process full valid workflow lifecycle: Draft -> Submitted -> Approved -> Published -> Archived', async () => {
    // 1. Create document (Alice - Author) -> Draft
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Full Lifecycle Doc', body: 'Lifecycle Body' });

    const docId = createRes.body.document.id;
    expect(createRes.body.document.status).toBe('Draft');

    // 2. Submit document (Alice - Author) -> Submitted
    const submitRes = await request(app)
      .post('/api/submit')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ documentId: docId, expectedVersion: 1 });

    expect(submitRes.status).toBe(200);
    expect(submitRes.body.document.status).toBe('Submitted');

    // 3. Approve document (Bob - Reviewer) -> Approved
    const approveRes = await request(app)
      .post('/api/approve')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ documentId: docId, expectedVersion: 2 });

    expect(approveRes.status).toBe(200);
    expect(approveRes.body.document.status).toBe('Approved');

    // 4. Publish document (Admin) -> Published
    const publishRes = await request(app)
      .post('/api/publish')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ documentId: docId, expectedVersion: 3 });

    expect(publishRes.status).toBe(200);
    expect(publishRes.body.document.status).toBe('Published');

    // 5. Archive document (Admin) -> Archived
    const archiveRes = await request(app)
      .post('/api/archive')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ documentId: docId, expectedVersion: 4 });

    expect(archiveRes.status).toBe(200);
    expect(archiveRes.body.document.status).toBe('Archived');
  });

  it('should reject invalid state transition (Draft -> Approved) with 400 Bad Request', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Invalid Transition Doc', body: 'Body' });

    const docId = createRes.body.document.id;

    const approveRes = await request(app)
      .post('/api/approve')
      .set('Authorization', `Bearer ${bobToken}`)
      .send({ documentId: docId, expectedVersion: 1 });

    expect(approveRes.status).toBe(400);
    expect(approveRes.body.message).toContain('Invalid state transition');
  });

  it('should reject self-approval attempt (Reviewer approving own document) with 403 Forbidden', async () => {
    // Admin creates and submits document
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ title: 'Self Approval Doc', body: 'Body' });

    const docId = createRes.body.document.id;

    await request(app)
      .post('/api/submit')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ documentId: docId, expectedVersion: 1 });

    // Admin tries to approve his OWN document -> 403 Forbidden
    const approveRes = await request(app)
      .post('/api/approve')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ documentId: docId, expectedVersion: 2 });

    expect(approveRes.status).toBe(403);
    expect(approveRes.body.message).toBe("Forbidden: Users cannot perform action 'APPROVE' on their own documents");
  });

  it('should reject Author attempting to archive document with 403 Forbidden', async () => {
    const createRes = await request(app)
      .post('/api/documents')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ title: 'Archive Test Doc', body: 'Body' });

    const docId = createRes.body.document.id;

    const archiveRes = await request(app)
      .post('/api/archive')
      .set('Authorization', `Bearer ${aliceToken}`)
      .send({ documentId: docId, expectedVersion: 1 });

    expect(archiveRes.status).toBe(403);
    expect(archiveRes.body.message).toContain("Forbidden: Role 'author' is not authorized");
  });
});
