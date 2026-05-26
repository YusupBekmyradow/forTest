import { Module } from '@nestjs/common';
import { InSubcategoryService } from './in_subcategory.service';
import { InSubcategoryController } from './in_subcategory.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { InSubcategory } from './entities/in_subcategory.entity';
import { SubCategory } from '../sub-category/entities/sub-category.entity';

@Module({
  imports:[
    SequelizeModule.forFeature([InSubcategory, SubCategory])
  ], 
  controllers: [InSubcategoryController],
  providers: [InSubcategoryService],
})
export class InSubcategoryModule {}
