import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('AiAssessment (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /ai-assessment/read/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/ai-assessment/read/not-a-uuid')
      .set(withTenant());
    logResponse('GET /ai-assessment/read/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });

  it('POST /ai-assessment/create -> 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/ai-assessment/create')
      .set(withTenant())
      .send({ any: 'value' });
    logResponse('POST /ai-assessment/create', res);
    expect([201]).toContain(res.status);
  });

  it('POST /ai-assessment/search -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/ai-assessment/search')
      .set(withTenant())
      .send({ filters: {}, pagination: {}, sort: {} });
    logResponse('POST /ai-assessment/search', res);
    expect([200]).toContain(res.status);
  });
});


