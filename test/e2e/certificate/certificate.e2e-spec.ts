import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { createTestApp, withTenant } from '../utils/app.factory';
import { logResponse } from '../utils/log.helper';

describe('Certificate (e2e)', () => {
  let app: INestApplication;
  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(async () => {
    await app.close();
  });

  it('POST /certificate/generateDid -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/certificate/generateDid')
      .send({ userId: 'user-1' });
    logResponse('POST /certificate/generateDid', res);
    expect([200]).toContain(res.status);
  });

  it('POST /certificate/schema -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/certificate/schema')
      .send({ schema: {} });
    logResponse('POST /certificate/schema', res);
    expect([200]).toContain(res.status);
  });

  it('POST /certificate/template -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/certificate/template')
      .send({ schemaId: 'schema-1', template: {} });
    logResponse('POST /certificate/template', res);
    expect([200]).toContain(res.status);
  });

  it('POST /certificate/issue -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/certificate/issue')
      .send({ any: 'value' });
    logResponse('POST /certificate/issue', res);
    expect([200]).toContain(res.status);
  });

  it('POST /certificate/render -> 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/certificate/render')
      .send({ credentialId: 'c1', templateId: 't1' });
    logResponse('POST /certificate/render', res);
    expect([200]).toContain(res.status);
  });
});


