import { Test, TestingModule } from '@nestjs/testing';
import { InSubcategoryService } from './in_subcategory.service';

describe('InSubcategoryService', () => {
  let service: InSubcategoryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [InSubcategoryService],
    }).compile();

    service = module.get<InSubcategoryService>(InSubcategoryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
