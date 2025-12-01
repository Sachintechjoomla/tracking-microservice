import { Test } from '@nestjs/testing';
import { TrackingContentController } from '../../../src/modules/tracking_content/tracking_content.controller';
import { TrackingContentService } from '../../../src/modules/tracking_content/tracking_content.service';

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

describe('TrackingContentController (unit)', () => {
  let controller: TrackingContentController;
  let service: { getContentTrackingDetails: jest.Mock };

  beforeEach(async () => {
    service = { getContentTrackingDetails: jest.fn() };
    const moduleRef = await Test.createTestingModule({
      controllers: [TrackingContentController],
      providers: [
        { provide: TrackingContentService, useValue: service },
        { provide: 'CACHE_MANAGER', useValue: { get: jest.fn(), set: jest.fn() } }
      ],
    }).compile();

    controller = moduleRef.get(TrackingContentController);
  });

  it('delegates to service on GET /read/:id', async () => {
    const res = createMockResponse();
    const req: any = { headers: { tenantid: 't' } };
    service.getContentTrackingDetails.mockImplementation((_req: any, _id: string, response: any) => {
      response.status(200).json({ ok: true });
    });
    await controller.getContentTrackingDetails('00000000-0000-0000-0000-000000000000', req, res);
    expect(service.getContentTrackingDetails).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(200);
  });
});

