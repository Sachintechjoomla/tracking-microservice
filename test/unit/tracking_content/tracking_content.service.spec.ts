import { Test } from '@nestjs/testing';
import { TrackingContentService } from '../../../src/modules/tracking_content/tracking_content.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ContentTracking } from '../../../src/modules/tracking_content/entities/tracking-content-entity';
import { ContentTrackingDetail } from '../../../src/modules/tracking_content/entities/tracking-content-details-entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { LoggerService } from '../../../src/common/logger/logger.service';
import { KafkaService } from '../../../src/kafka/kafka.service';

function createMockResponse() {
  const res: any = {};
  res.statusCode = 200;
  res.status = jest.fn().mockImplementation((code: number) => {
    res.statusCode = code;
    return res;
  });
  res.json = jest.fn().mockImplementation((body: any) => {
    res.body = body;
    return res;
  });
  res.send = res.json;
  return res;
}

describe('TrackingContentService (unit)', () => {
  let service: TrackingContentService;
  let contentRepo: jest.Mocked<Repository<ContentTracking>>;
  let detailRepo: jest.Mocked<Repository<ContentTrackingDetail>>;
  let cache: { get: jest.Mock; set: jest.Mock };
  let config: { get: jest.Mock };
  let ds: { query: jest.Mock };
  let logger: { log: jest.Mock; error: jest.Mock };
  let kafka: { publishContentTrackingEvent: jest.Mock };

  beforeEach(async () => {
    contentRepo = {
      findOne: jest.fn(),
      findAndCount: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
    } as any;
    detailRepo = {
      save: jest.fn(),
      find: jest.fn(),
      delete: jest.fn(),
    } as any;
    cache = { get: jest.fn(), set: jest.fn() };
    config = { get: jest.fn().mockReturnValue(60) };
    ds = { query: jest.fn() };
    logger = { log: jest.fn(), error: jest.fn() };
    kafka = { publishContentTrackingEvent: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        TrackingContentService,
        { provide: getRepositoryToken(ContentTracking), useValue: contentRepo },
        { provide: getRepositoryToken(ContentTrackingDetail), useValue: detailRepo },
        { provide: CACHE_MANAGER, useValue: cache },
        { provide: ConfigService, useValue: config },
        { provide: DataSource, useValue: ds },
        { provide: LoggerService, useValue: logger },
        { provide: KafkaService, useValue: kafka },
      ],
    }).compile();
    service = moduleRef.get(TrackingContentService);
  });

  describe('getContentTrackingDetails', () => {
    it('returns 400 when tenantId missing', async () => {
      const req: any = { headers: {} };
      const res = createMockResponse();
      await service.getContentTrackingDetails(req, '00000000-0000-0000-0000-000000000000', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('returns 400 for invalid uuid', async () => {
      const req: any = { headers: { tenantid: 't' } };
      const res = createMockResponse();
      await service.getContentTrackingDetails(req, 'not-a-uuid', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('returns 404 if not found', async () => {
      const req: any = { headers: { tenantid: '00000000-0000-0000-0000-000000000000' } };
      const res = createMockResponse();
      cache.get.mockResolvedValue(undefined);
      jest.spyOn(service, 'findContent').mockResolvedValue(false as any);
      await service.getContentTrackingDetails(req, '123e4567-e89b-12d3-a456-426614174000', res as any);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('hits cache and returns 200', async () => {
      const req: any = { headers: { tenantid: '00000000-0000-0000-0000-000000000000' } };
      const res = createMockResponse();
      const cached = { id: 'X' };
      cache.get.mockResolvedValue(cached);
      await service.getContentTrackingDetails(req, '123e4567-e89b-12d3-a456-426614174000', res as any);
      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.body.result).toEqual(cached);
    });
  });

  describe('createContentTracking', () => {
    it('returns 400 for invalid userId uuid', async () => {
      const req: any = { tenantId: '00000000-0000-0000-0000-000000000000' };
      const res = createMockResponse();
      const dto: any = { userId: 'bad', detailsObject: [], courseId: 'c', contentId: 'd', unitId: 'u' };
      await service.createContentTracking(req, dto, res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('creates new tracking and details then returns 201', async () => {
      const req: any = { tenantId: '00000000-0000-0000-0000-000000000000' };
      const res = createMockResponse();
      const dto: any = {
        userId: '123e4567-e89b-12d3-a456-426614174111',
        courseId: 'course1',
        contentId: 'content1',
        unitId: 'unit1',
        detailsObject: [{ eid: 'START', edata: { progress: 10 } }],
      };
      ds.query.mockResolvedValueOnce([]); // no existing content
      contentRepo.save.mockResolvedValue({ contentTrackingId: '00000000-0000-0000-0000-000000000222' } as any);
      detailRepo.save.mockResolvedValue([{ id: 1 }] as any);
      await service.createContentTracking(req, dto, res as any);
      expect(contentRepo.save).toHaveBeenCalled();
      expect(detailRepo.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe('deleteContentTracking', () => {
    it('returns 400 for invalid id', async () => {
      const req: any = { headers: { tenantid: 't' } };
      const res = createMockResponse();
      await service.deleteContentTracking(req, 'not-a-uuid', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('returns 404 when id not found', async () => {
      const req: any = { headers: { tenantid: 't' } };
      const res = createMockResponse();
      contentRepo.findOne.mockResolvedValue(null as any);
      await service.deleteContentTracking(req, '123e4567-e89b-12d3-a456-426614174333', res as any);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('deletes and returns 200', async () => {
      const req: any = { headers: { tenantid: 't' } };
      const res = createMockResponse();
      contentRepo.findOne.mockResolvedValue({ contentTrackingId: 'x' } as any);
      contentRepo.delete.mockResolvedValue({ affected: 1 } as any);
      detailRepo.delete.mockResolvedValue({ affected: 1 } as any);
      await service.deleteContentTracking(req, '123e4567-e89b-12d3-a456-426614174333', res as any);
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});


