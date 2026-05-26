import { Test, TestingModule } from '@nestjs/testing';
import { InSubcategoryController } from './in_subcategory.controller';
import { InSubcategoryService } from './in_subcategory.service';

describe('InSubcategoryController', () => {
  let controller: InSubcategoryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [InSubcategoryController],
      providers: [InSubcategoryService],
    }).compile();

    controller = module.get<InSubcategoryController>(InSubcategoryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
