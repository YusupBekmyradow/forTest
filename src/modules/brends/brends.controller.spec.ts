import { Test, TestingModule } from '@nestjs/testing';
import { BrendsController } from './brends.controller';
import { BrendsService } from './brends.service';

describe('BrendsController', () => {
  let controller: BrendsController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrendsController],
      providers: [BrendsService],
    }).compile();

    controller = module.get<BrendsController>(BrendsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
