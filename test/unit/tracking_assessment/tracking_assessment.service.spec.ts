import { Test } from '@nestjs/testing';
import { TrackingAssessmentService } from '../../../src/modules/tracking_assessment/tracking_assessment.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { AssessmentTracking } from '../../../src/modules/tracking_assessment/entities/tracking-assessment-entity';
import { AssessmentTrackingScoreDetail } from '../../../src/modules/tracking_assessment/entities/tracking-assessment-score-details-entity';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { ConfigService } from '@nestjs/config';
import { DataSource, Repository } from 'typeorm';
import { LoggerService } from '../../../src/common/logger/logger.service';
import { KafkaService } from '../../../src/kafka/kafka.service';
import { AiAssessment } from '../../../src/modules/ai_assessment/entities/ai-assessment-entity';
import { AnswerSheetSubmissions } from '../../../src/modules/answer_sheet_submissions/entities/answer-sheet-submissions-entity';
import { AnswerSheetSubmissionsService } from '../../../src/modules/answer_sheet_submissions/answer_sheet_submissions.service';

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

describe('TrackingAssessmentService (unit)', () => {
  let service: TrackingAssessmentService;
  let assessRepo: jest.Mocked<Repository<AssessmentTracking>>;
  let detailRepo: jest.Mocked<Repository<AssessmentTrackingScoreDetail>>;
  let aiRepo: jest.Mocked<Repository<AiAssessment>>;
  let ansRepo: jest.Mocked<Repository<AnswerSheetSubmissions>>;
  let cache: { get: jest.Mock; set: jest.Mock };
  let config: { get: jest.Mock };
  let ds: { query: jest.Mock };
  let logger: { log: jest.Mock; error: jest.Mock };
  let kafka: { publishTrackingEvent: jest.Mock };
  let answerSheetSubmissionsService: { fetchEvalutionTypes: jest.Mock };

  beforeEach(async () => {
    assessRepo = {
      findOne: jest.fn(),
      find: jest.fn(),
      findAndCount: jest.fn(),
      save: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    } as any;
    detailRepo = {
      save: jest.fn(),
      find: jest.fn(),
      delete: jest.fn(),
      update: jest.fn(),
    } as any;
    aiRepo = {} as any;
    ansRepo = {} as any;
    cache = { get: jest.fn(), set: jest.fn() };
    config = { get: jest.fn().mockReturnValue(60) };
    ds = { query: jest.fn() };
    logger = { log: jest.fn(), error: jest.fn() };
    kafka = { publishTrackingEvent: jest.fn() };
    answerSheetSubmissionsService = { fetchEvalutionTypes: jest.fn() };

    const moduleRef = await Test.createTestingModule({
      providers: [
        TrackingAssessmentService,
        { provide: getRepositoryToken(AssessmentTracking), useValue: assessRepo },
        { provide: getRepositoryToken(AssessmentTrackingScoreDetail), useValue: detailRepo },
        { provide: getRepositoryToken(AiAssessment), useValue: aiRepo },
        { provide: getRepositoryToken(AnswerSheetSubmissions), useValue: ansRepo },
        { provide: CACHE_MANAGER, useValue: cache },
        { provide: ConfigService, useValue: config },
        { provide: DataSource, useValue: ds },
        { provide: LoggerService, useValue: logger },
        { provide: KafkaService, useValue: kafka },
        { provide: AnswerSheetSubmissionsService, useValue: answerSheetSubmissionsService },
      ],
    }).compile();
    service = moduleRef.get(TrackingAssessmentService);
  });

  describe('getAssessmentTrackingDetails', () => {
    it('400 when tenant missing', async () => {
      const req: any = { headers: {} };
      const res = createMockResponse();
      await service.getAssessmentTrackingDetails(req, '123e4567-e89b-12d3-a456-426614174000', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('400 when id invalid uuid', async () => {
      const req: any = { headers: { tenantid: 't' } };
      const res = createMockResponse();
      await service.getAssessmentTrackingDetails(req, 'not-a-uuid', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });
  });

  describe('createAssessmentTracking', () => {
    it('400 for invalid userId uuid', async () => {
      const req: any = { tenantId: '00000000-0000-0000-0000-000000000000' };
      const res = createMockResponse();
      const dto: any = { userId: 'bad', assessmentSummary: [] };
      await service.createAssessmentTracking(req, dto, res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('201 for successful create', async () => {
      const req: any = { tenantId: '00000000-0000-0000-0000-000000000000' };
      const res = createMockResponse();
      const dto: any = {
        userId: '123e4567-e89b-12d3-a456-426614174111',
        contentId: 'c',
        courseId: 'co',
        unitId: 'u',
        assessmentSummary: [],
      };
      assessRepo.save.mockResolvedValue({ assessmentTrackingId: '00000000-0000-0000-0000-000000000222' } as any);
      detailRepo.save.mockResolvedValue([{ id: 1 }] as any);
      await service.createAssessmentTracking(req, dto, res as any);
      expect(assessRepo.save).toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(201);
    });
  });

  describe('updateAssessmentTracking', () => {
    it('400 invalid uuid', async () => {
      const res = createMockResponse();
      await service.updateAssessmentTracking({}, 'not-a-uuid', {}, res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('404 not found', async () => {
      const res = createMockResponse();
      assessRepo.findOne.mockResolvedValue(null as any);
      await service.updateAssessmentTracking({}, '123e4567-e89b-12d3-a456-426614174333', {}, res as any);
      expect(res.status).toHaveBeenCalledWith(404);
    });

    it('200 success', async () => {
      const res = createMockResponse();
      assessRepo.findOne.mockResolvedValue({ assessmentTrackingId: 'x' } as any);
      detailRepo.update.mockResolvedValue({} as any);
      assessRepo.save.mockResolvedValue({} as any);
      await service.updateAssessmentTracking({}, '123e4567-e89b-12d3-a456-426614174333', {}, res as any);
      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('deleteAssessmentTracking', () => {
    it('400 invalid uuid', async () => {
      const res = createMockResponse();
      await service.deleteAssessmentTracking({}, 'not-a-uuid', res as any);
      expect(res.status).toHaveBeenCalledWith(400);
    });

    it('404 not found', async () => {
      const res = createMockResponse();
      assessRepo.findOne.mockResolvedValue(null as any);
      await service.deleteAssessmentTracking({}, '123e4567-e89b-12d3-a456-426614174444', res as any);
      expect(res.status).toHaveBeenCalledWith(404);
    });
  });
});
