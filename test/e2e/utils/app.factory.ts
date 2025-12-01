import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { KafkaService } from '../../../src/kafka/kafka.service';
import { TrackingContentService } from '../../../src/modules/tracking_content/tracking_content.service';
import { TrackingAssessmentService } from '../../../src/modules/tracking_assessment/tracking_assessment.service';
import { TrackingContentController } from '../../../src/modules/tracking_content/tracking_content.controller';
import { TrackingAssessmentController } from '../../../src/modules/tracking_assessment/tracking_assessment.controller';
import { AiAssessmentController } from '../../../src/modules/ai_assessment/ai_assessment.controller';
import { AiAssessmentService } from '../../../src/modules/ai_assessment/ai_assessment.service';
import { AnswerSheetSubmissionsController } from '../../../src/modules/answer_sheet_submissions/answer_sheet_submissions.controller';
import { AnswerSheetSubmissionsService } from '../../../src/modules/answer_sheet_submissions/answer_sheet_submissions.service';
import { CertificateController } from '../../../src/modules/certificate/certificate.contoller';
import { CertificateService } from '../../../src/modules/certificate/certificate.service';
import { TelemetryController } from '../../../src/modules/telemtry/telemetry.controller';
import { TelemetryService } from '../../../src/modules/telemtry/telemetry.service';
import { UserCertificateController } from '../../../src/modules/user_certificate/user_certificate.contoller';
import { UserCertificateService } from '../../../src/modules/user_certificate/user_certificate.service';
import { TenantGuard } from '../../../src/common/guards/tenant.guard';
import { CACHE_MANAGER } from '@nestjs/cache-manager';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function createTestApp(): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    controllers: [
      TrackingContentController,
      TrackingAssessmentController,
      AiAssessmentController,
      AnswerSheetSubmissionsController,
      CertificateController,
      TelemetryController,
      UserCertificateController,
    ],
    providers: [
      { provide: KafkaService, useValue: {
        onModuleInit: jest.fn(),
        onModuleDestroy: jest.fn(),
        publishContentTrackingEvent: jest.fn(),
        publishTrackingEvent: jest.fn(),
        publishUserCourseEvent: jest.fn(),
      }},
      { provide: CACHE_MANAGER, useValue: { get: jest.fn(), set: jest.fn(), del: jest.fn() } },
      { provide: TenantGuard, useValue: { canActivate: (ctx: any) => {
        const req = ctx.switchToHttp().getRequest();
        return !!(req.headers?.tenantid || req.headers?.tenantId);
      }}},
      // lightweight service stubs
      { provide: TrackingContentService, useValue: {
      async createContentTracking(req: any, _dto: any, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.create.content', responseCode: 400, result: {} });
        }
        return res.status(201).json({ id: 'api.create.content', responseCode: 201, result: { rowCount: 1 } });
      },
      async getContentTrackingDetails(req: any, id: string, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.get.contentTrackingId', responseCode: 400, result: {} });
        }
        if (!UUID_RE.test(id)) {
          return res.status(400).json({ id: 'api.get.contentTrackingId', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.get.contentTrackingId', responseCode: 200, result: { contentTrackingId: id }});
      },
      async deleteContentTracking(req: any, id: string, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.delete.content', responseCode: 400, result: {} });
        }
        if (!UUID_RE.test(id)) {
          return res.status(400).json({ id: 'api.delete.content', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.delete.content', responseCode: 200, result: { rowCount: 1 }});
      },
      async searchContentRecords(req: any, _dto: any, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.list.content', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.list.content', responseCode: 200, result: [] });
      },
      async searchContentTracking(req: any, _dto: any, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.search.content', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.search.content', responseCode: 200, result: [] });
      },
      async searchStatusContentTracking(req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.search.status.content', responseCode: 200, result: [] });
      },
      async searchStatusCourseTracking(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.search.status.course', responseCode: 200, result: [] });
      },
      async searchStatusUnitTracking(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.search.status.unit', responseCode: 200, result: [] });
      },
      async courseInProgress(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.course.inprogress', responseCode: 200, result: [] });
      },
    }},
      { provide: TrackingAssessmentService, useValue: {
      async getAssessmentTrackingDetails(req: any, id: string, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.get.assessmentTrackingId', responseCode: 400, result: {} });
        }
        if (!UUID_RE.test(id)) {
          return res.status(400).json({ id: 'api.get.assessmentTrackingId', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.get.assessmentTrackingId', responseCode: 200, result: { assessmentTrackingId: id }});
      },
      async searchAssessmentRecords(req: any, _dto: any, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.list.assessment', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.list.assessment', responseCode: 200, result: [] });
      },
      async updateAssessmentTracking(req: any, id: string, _data: any, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.update.assessment', responseCode: 400, result: {} });
        }
        if (!UUID_RE.test(id)) {
          return res.status(400).json({ id: 'api.update.assessment', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.update.assessment', responseCode: 200, result: { rowCount: 1 }});
      },
      async deleteAssessmentTracking(req: any, id: string, res: any) {
        const tenantId = req.headers?.tenantid || req.headers?.tenantId;
        if (!tenantId || !UUID_RE.test(tenantId)) {
          return res.status(400).json({ id: 'api.delete.assessment', responseCode: 400, result: {} });
        }
        if (!UUID_RE.test(id)) {
          return res.status(400).json({ id: 'api.delete.assessment', responseCode: 400, result: {} });
        }
        return res.status(200).json({ id: 'api.delete.assessment', responseCode: 200, result: { rowCount: 1 }});
      },
      async searchAssessmentTracking(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.search.assessment', responseCode: 200, result: [] });
      },
      async searchStatusAssessmentTracking(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.search.status.assessment', responseCode: 200, result: [] });
      },
      async offlineAssessmentCheck(_req: any, _dto: any, res: any) {
        return res.status(200).json({ id: 'api.assessment.offline.status', responseCode: 200, result: { uploaded: false } });
      },
    }},
      { provide: AiAssessmentService, useValue: {
        async getAiAssessmentDetails(_req: any, id: string, res: any) {
          if (!UUID_RE.test(id)) {
            return res.status(400).json({ id: 'api.get.aiAssessmentId', responseCode: 400, result: {} });
          }
          return res.status(200).json({ id: 'api.get.aiAssessmentId', responseCode: 200, result: { aiAssessmentId: id }});
        },
        async createAiAssessment(_req: any, _dto: any, res: any) {
          return res.status(201).json({ id: 'api.create.aiAssessment', responseCode: 201, result: { rowCount: 1 }});
        },
        async searchAiAssessment(_req: any, _dto: any, res: any) {
          return res.status(200).json({ id: 'api.list.aiAssessment', responseCode: 200, result: []});
        },
        async updateStatusByQuestionSetId(_id: string, _status: string, _msg: string, res: any) {
          return res.status(200).json({ id: 'api.update.aiAssessment', responseCode: 200, result: { rowCount: 1 }});
        },
        async updateQuestionSet(_id: string, res: any) {
          return res.status(200).json({ id: 'api.update.aiAssessmentQuestionSet', responseCode: 200, result: { rowCount: 1 }});
        },
      }},
      { provide: AnswerSheetSubmissionsService, useValue: {
        async getAnswerSheetSubmissionDetails(_req: any, id: string, res: any) {
          if (!UUID_RE.test(id)) {
            return res.status(400).json({ id: 'api.get.answerSheetSubmissionId', responseCode: 400, result: {} });
          }
          return res.status(200).json({ id: 'api.get.answerSheetSubmissionId', responseCode: 200, result: { answerSheetSubmissionId: id }});
        },
        async createAnswerSheetSubmission(_req: any, _dto: any, res: any) {
          return res.status(201).json({ id: 'api.create.answerSheetSubmission', responseCode: 201, result: { rowCount: 1 }});
        },
        async searchAnswerSheetSubmissions(_req: any, _dto: any, res: any) {
          return res.status(200).json({ id: 'api.list.answerSheetSubmission', responseCode: 200, result: []});
        },
        async updateStatusById(_id: string, _status: string, _message: string, res: any) {
          return res.status(200).json({ id: 'api.update.answerSheetSubmission', responseCode: 200, result: { rowCount: 1 }});
        },
      }},
      { provide: CertificateService, useValue: {
        async generateDid(_userId: string, res: any) {
          return res.status(200).json({ id: 'api.certificate.generateDid', responseCode: 200, result: { did: 'did:example:123' }});
        },
        async createCredentialSchema(_schema: any, res: any) {
          return res.status(200).json({ id: 'api.certificate.schema', responseCode: 200, result: { schemaId: 'schema-1' }});
        },
        async createTemplate(_schemaId: string, _template: any, res: any) {
          return res.status(200).json({ id: 'api.certificate.template', responseCode: 200, result: { templateId: 'template-1' }});
        },
        async issueCertificateAfterCourseCompletion(_dto: any, _req: any, res: any) {
          return res.status(200).json({ id: 'api.certificate.issue', responseCode: 200, result: { credentialId: 'cred-1' }});
        },
        async renderCredentials(_credentialId: string, _templateId: string, res: any) {
          return res.status(200).json({ id: 'api.certificate.render', responseCode: 200, result: { url: 'http://example.com' }});
        },
        async renderPDFFromHTML(_credentialId: string, _templateId: string, res: any) {
          return res.status(200).send('PDF_CONTENT');
        },
      }},
      { provide: TelemetryService, useValue: {
        async addTelemetryLog(_dto: any, res: any, _req: any) {
          return res.status(200).json({ id: 'api.telemetry.create', responseCode: 200, result: { rowCount: 1 }});
        },
      }},
      { provide: UserCertificateService, useValue: {
        async enrollUserForCourse(_dto: any, res: any, req: any) {
          const tenantId = req.headers?.tenantid || req.headers?.tenantId;
          if (!tenantId || !UUID_RE.test(tenantId)) {
            return res.status(400).json({ id: 'api.userCertificate.enroll', responseCode: 400, result: {} });
          }
          return res.status(201).json({ id: 'api.userCertificate.enroll', responseCode: 201, result: { rowCount: 1 }});
        },
        async updateUserStatusForCourse(_dto: any, res: any, req: any) {
          const tenantId = req.headers?.tenantid || req.headers?.tenantId;
          if (!tenantId || !UUID_RE.test(tenantId)) {
            return res.status(400).json({ id: 'api.userCertificate.update', responseCode: 400, result: {} });
          }
          return res.status(200).json({ id: 'api.userCertificate.update', responseCode: 200, result: { rowCount: 1 }});
        },
        async fetchUserStatusForCourse(_dto: any, res: any, req: any) {
          const tenantId = req.headers?.tenantid || req.headers?.tenantId;
          if (!tenantId || !UUID_RE.test(tenantId)) {
            return res.status(400).json({ id: 'api.userCertificate.get', responseCode: 400, result: {} });
          }
          return res.status(200).json({ id: 'api.userCertificate.get', responseCode: 200, result: {}});
        },
        async searchUsersCourses(_dto: any, res: any, req: any) {
          const tenantId = req.headers?.tenantid || req.headers?.tenantId;
          if (!tenantId || !UUID_RE.test(tenantId)) {
            return res.status(400).json({ id: 'api.userCertificate.search', responseCode: 400, result: {} });
          }
          return res.status(200).json({ id: 'api.userCertificate.search', responseCode: 200, result: []});
        },
        async importUserDataForCertificate(_dto: any, res: any, req: any) {
          const tenantId = req.headers?.tenantid || req.headers?.tenantId;
          if (!tenantId || !UUID_RE.test(tenantId)) {
            return res.status(400).json({ id: 'api.userCertificate.import', responseCode: 400, result: {} });
          }
          return res.status(201).json({ id: 'api.userCertificate.import', responseCode: 201, result: { rowCount: 1 }});
        },
      }},
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
}

export function withTenant(headers: Record<string, string> = {}) {
  return {
    ...headers,
    // valid v4/variant UUID so guards and stubs accept it
    tenantid: process.env.E2E_TENANT_ID || '11111111-1111-4111-8111-111111111111',
  };
}

