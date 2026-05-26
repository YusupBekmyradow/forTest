import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { CategoryController } from './category.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Category } from './entities/category.entity';
import { Good } from '../goods/entities/good.entity';
import { Basket } from '../basket/entities/basket.entity';
import { GoodsModule } from '../goods/goods.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [SequelizeModule.forFeature([Category, Good, Basket]),
    GoodsModule, JwtModule],
  controllers: [CategoryController],
  providers: [CategoryService],
  exports: [CategoryService, SequelizeModule]
})
export class CategoryModule { }
