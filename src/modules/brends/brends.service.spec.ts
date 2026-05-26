import { Test, TestingModule } from '@nestjs/testing';
import { BrendsService } from './brends.service';

describe('BrendsService', () => {
  let service: BrendsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrendsService],
    }).compile();

    service = module.get<BrendsService>(BrendsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
