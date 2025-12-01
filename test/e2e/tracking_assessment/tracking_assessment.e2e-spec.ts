import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('TrackingAssessment (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /assessment/read/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/assessment/read/not-a-uuid')
      .set(withTenant());
    logResponse('GET /assessment/read/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });

  it('POST /assessment/list -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/assessment/list')
      .set(withTenant())
      .send({ filters: {}, pagination: {}, sort: {} });
    logResponse('POST /assessment/list', res);
    expect([200]).toContain(res.status);
  });

  it('POST /assessment/update/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/assessment/update/not-a-uuid')
      .set(withTenant())
      .send({ any: 'value' });
    logResponse('POST /assessment/update/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });

  it('DELETE /assessment/delete/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .delete('/assessment/delete/not-a-uuid')
      .set(withTenant());
    logResponse('DELETE /assessment/delete/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });
});


