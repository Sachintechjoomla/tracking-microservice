import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('TrackingContent (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('GET /content/read/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .get('/content/read/not-a-uuid')
      .set(withTenant());
    logResponse('GET /content/read/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });

  it('POST /content/list -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/content/list')
      .set(withTenant())
      .send({ filters: {}, pagination: {}, sort: {} });
    logResponse('POST /content/list', res);
    expect([200]).toContain(res.status);
  });

  it('POST /content/create -> 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/content/create')
      .set(withTenant())
      .send({ any: 'value' });
    logResponse('POST /content/create', res);
    expect([201]).toContain(res.status);
  });

  it('DELETE /content/delete/not-a-uuid -> 400', async () => {
    const res = await request(app.getHttpServer())
      .delete('/content/delete/not-a-uuid')
      .set(withTenant());
    logResponse('DELETE /content/delete/not-a-uuid', res);
    expect([400]).toContain(res.status);
  });
});


