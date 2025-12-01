import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('UserCertificate (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /user_certificate/status/create -> 201', async () => {
    const res = await request(app.getHttpServer())
      .post('/user_certificate/status/create')
      .set(withTenant())
      .send({ userId: 'u1', courseId: 'c1' });
    logResponse('POST /user_certificate/status/create', res);
    expect([201]).toContain(res.status);
  });

  it('POST /user_certificate/status/get -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/user_certificate/status/get')
      .set(withTenant())
      .send({ userId: 'u1', courseId: 'c1' });
    logResponse('POST /user_certificate/status/get', res);
    expect([200]).toContain(res.status);
  });

  it('POST /user_certificate/status/create without tenant -> 400', async () => {
    const res = await request(app.getHttpServer())
      .post('/user_certificate/status/create')
      .send({ userId: 'u1', courseId: 'c1' });
    logResponse('POST /user_certificate/status/create (no tenant)', res);
    expect([400]).toContain(res.status);
  });
});


