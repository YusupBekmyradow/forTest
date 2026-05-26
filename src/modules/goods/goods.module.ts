import { forwardRef, Module } from '@nestjs/common';
import { GoodsService } from './goods.service';
import { GoodsController } from './goods.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Good } from './entities/good.entity';
import { Category } from '../category/entities/category.entity';
import { SubCategory } from '../sub-category/entities/sub-category.entity';
import { InSubcategory } from '../in_subcategory/entities/in_subcategory.entity';
import { CategoryModule } from '../category/category.module';
import { Basket } from '../basket/entities/basket.entity';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [ 
    JwtModule, 
    forwardRef(() => CategoryModule),
    SequelizeModule.forFeature([Good, Category, SubCategory, InSubcategory, Basket]),
  ],
  providers: [GoodsService],
  controllers: [GoodsController],
  exports: [GoodsService],
})
export class GoodsModule { }
