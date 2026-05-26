import { Module } from '@nestjs/common';
import { FavoriteService } from './favorite.service';
import { FavoriteController } from './favorite.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Favorite } from './entities/favorite.entity';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    JwtModule,
    SequelizeModule.forFeature([Favorite])
  ],
  controllers: [FavoriteController],
  providers: [FavoriteService],
})
export class FavoriteModule { }
