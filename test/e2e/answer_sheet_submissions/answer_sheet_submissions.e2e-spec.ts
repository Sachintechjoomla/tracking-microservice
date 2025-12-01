import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('AnswerSheetSubmissions (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /answer-sheet-submissions/read/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/answer-sheet-submissions/read/not-a-uuid')
      .set(withTenant());
    logResponse('GET /answer-sheet-submissions/read/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });

  it('POST /answer-sheet-submissions/create -> 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/answer-sheet-submissions/create')
      .set(withTenant())
      .send({ any: 'value' });
    logResponse('POST /answer-sheet-submissions/create', res);
    expect([201]).toContain(res.status);
  });

  it('POST /answer-sheet-submissions/search -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/answer-sheet-submissions/search')
      .set(withTenant())
      .send({ filters: {}, pagination: {}, sort: {} });
    logResponse('POST /answer-sheet-submissions/search', res);
    expect([200]).toContain(res.status);
  });
});


