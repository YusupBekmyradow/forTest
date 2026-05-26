import { Module } from '@nestjs/common';
import { BrendsService } from './brends.service';
import { BrendsController } from './brends.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Brend } from './entities/brend.entity';
import { Good } from '../goods/entities/good.entity';
import { CategoryModule } from '../category/category.module';
import { UploadModule } from '../upload/upload.module';

@Module({
  imports: [
    SequelizeModule.forFeature([Brend, Good]),
    CategoryModule, 
    UploadModule,
  ],
  controllers: [BrendsController],
  providers: [BrendsService],
})
export class BrendsModule {}
