import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp } from '../utils/app.factory';

describe('Telemetry (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /telemetry -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/telemetry')
      .send({ event: 'test', ts: Date.now() });
    expect([200]).toContain(res.status);
  });
});


