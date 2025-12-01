import { Test, TestingModule } from '@nestjs/testing';
import { Controller, Get, INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { KafkaService } from '../src/kafka/kafka.service';

describe('AppController (e2e)', () => {
  let app: INestApplication;

  beforeEach(async () => {
    @Controller()
    class TestController {
      @Get()
      getHello(): string {
        return 'Hello World!';
      }
    }

    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [TestController],
      providers: [
        {
          provide: KafkaService,
          useValue: {
            onModuleInit: jest.fn(),
            onModuleDestroy: jest.fn(),
          },
        },
      ],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Hello World!');
  });
});
