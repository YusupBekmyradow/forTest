import { Module } from '@nestjs/common';
import { SubCategoryService } from './sub-category.service';
import { SubCategoryController } from './sub-category.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Category } from '../category/entities/category.entity';
import { SubCategory } from './entities/sub-category.entity';

@Module({
  imports: [SequelizeModule.forFeature([Category, SubCategory])],
  controllers: [SubCategoryController],
  providers: [SubCategoryService],
})
export class SubCategoryModule {}
