import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Favorite } from './entities/favorite.entity';
import { Good } from '../goods/entities/good.entity';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';

@Injectable()
export class FavoriteService {
  constructor(
    @InjectModel(Favorite) private favoriteRepository: typeof Favorite,
  ) { }

  async updatefavorite(good_guid: string, user_guid: string) {
    try {
      const exist = await this.favoriteRepository.findOne({
        where: { good_guid: good_guid, user_guid: user_guid }
      })

      if (!exist) {
        await this.favoriteRepository.create({
          good_guid: good_guid,
          user_guid: user_guid,
        } as any)
        const is_favorite = true;
        return successResponse(HttpStatuses.OK, is_favorite, 'favorite update successfully')
      } else {
        await exist.destroy()
        const is_favorite = false;
        return successResponse(HttpStatuses.OK, is_favorite, 'favorite update successfully')
      }

    } catch (error: any) {
      throw new InternalServerErrorException('messages.FAVORITE.UPDATE_ERROR');
    }
  }


  async userfavorite(user_guid: string, page: number = 1, limit: number = 10) {
    try {
      const offset = (page - 1) * limit;
      const { rows: user, count: totalItem } = await this.favoriteRepository.findAndCountAll({
        where: { user_guid: user_guid },
        attributes: [],
        limit,
        offset,
        distinct: true,
        include: [
          {
            model: Good,
            as: 'good',
            attributes: ['guid', 'name', 'images_path', 'description', 'barcode', 'goods_code', 'price', 'discount_price', 'goods_reduce'],
            required: true
          }
        ]
      });

      if (!user || user.length === 0) {
        throw new NotFoundException('messages.FAVORITE.NOT_FOUND');
      }

      const totalPages = Math.ceil(totalItem / limit);

      const response = {
        item: user,
        meta: {
          totalItem,
          ItemPerPage: limit,
          totalPages,
          currentPage: page
        }
      }

      return successResponse(HttpStatuses.OK, response, 'Get favorite successfully')
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.FAVORITE.FETCHING_ERROR');
    }
  }
}
