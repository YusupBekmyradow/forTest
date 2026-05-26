import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreateBasketDto } from './dto/create-basket.dto';
import { InjectModel } from '@nestjs/sequelize';
import { Basket } from './entities/basket.entity';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { Good } from '../goods/entities/good.entity';


@Injectable()
export class BasketService {
  constructor(
    @InjectModel(Basket) private basketRepository: typeof Basket,
  ) { }

  async shootBasket(dto: CreateBasketDto, user_guid: string) {
    try {
      const item = await this.basketRepository.findOne({
        where: { user_guid: user_guid, good_guid: dto.good_guid },
        include: [{ model: Good, as: 'good' }]
      });

      if (item) {
        if (item.get_goods_count < item.good.goods_count) {
          await item.increment('get_goods_count');
          await item.reload();
        }
      } else {
        await this.basketRepository.create({
          ...dto,
          get_goods_count: 1
        } as any);
      }

      const basketData = await this.getUpdatedBasketResponse(user_guid);
      return successResponse(HttpStatuses.OK, basketData, 'Basked updated successfully')
    } catch (error: any) {
      throw new InternalServerErrorException('messages.BASKET.INCREMENT_ERROR');
    }

  }


  async decrementBasket(dto: CreateBasketDto, user_guid: string) {
    try {
      const item = await this.basketRepository.findOne({
        where: {
          user_guid: user_guid,
          good_guid: dto.good_guid
        }
      });

      if (!item) {
        throw new NotFoundException('messages.BASKET.ITEM_NOT_FOUND');
      }

      if (item.get_goods_count > 1) {
        await item.decrement('get_goods_count', { by: 1 });
        await item.reload();
      }
      else {
        await item.destroy();
      }
      const basketData = await this.getUpdatedBasketResponse(user_guid);

      return successResponse(HttpStatuses.OK, basketData, 'Item removed from basket');

    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.BASKET.DECREMENT_ERROR');
    }
  }



  async getBaskets(user_guid: string) {
    try {
      const basketData = await this.getUpdatedBasketResponse(user_guid);

      if (!basketData.items || basketData.items.length === 0) {
        throw new NotFoundException('messages.BASKET.EMPTY');
      }

      return successResponse(HttpStatuses.OK, basketData, 'Baskets get successfully');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.BASKET.FETCHING_ERROR');
    }

  }

  async removeItemFromBasket(dto: CreateBasketDto, user_guid: string) {
    try {
      const deletedCount = await this.basketRepository.destroy({
        where: {
          user_guid: user_guid,
          good_guid: dto.good_guid
        }
      });

      if (deletedCount === 0) {
        throw new NotFoundException('messages.BASKET.ITEM_NOT_FOUND');
      }

      const basketData = await this.getUpdatedBasketResponse(user_guid);
      return successResponse(HttpStatuses.OK, basketData, 'Goods of Basket deleted successfully');
    } catch (error: any) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.BASKET.DELETING_ERROR');
    }
  }

  async clearUserBasket(user_guid: string) {
    try {
      await this.basketRepository.destroy({
        where: { user_guid }
      })
      const response = {
        items: [],
        delivery_is_enabled: false,
        delivery: 0,
        total_price: 0
      }

      return successResponse(HttpStatuses.OK, response, 'All Basket deleting successfully')
    } catch (error: any) {
      throw new InternalServerErrorException('messages.BASKET.CLEAR_ERROR');
    }
  }



  async getUpdatedBasketResponse(user_guid: string) {
    const items = await this.basketRepository.findAll({
      where: { user_guid },
      include: [{
        model: Good,
        as: 'good',
        attributes: ['guid', 'name', 'images_path', 'price', 'discount_price', 'goods_count']
      }]
    });

    let purePrice = 0;
    const finalItems: any[] = [];
    const updates: Promise<any>[] = [];

    for (const item of items) {
      const plain = item.get({ plain: true }) as any;
      if (!plain.good) continue;

      const stock = plain.good.goods_count;
      let currentCount = plain.get_goods_count;

      if (currentCount > stock) {
        currentCount = stock;
        updates.push(item.update({ get_goods_count: stock }));
      }

      const p = Number(plain.good.price || 0);
      const dp = Number(plain.good.discount_price || 0);
      const finalPrice = (dp > 0 && dp < p) ? dp : p;

      plain.get_goods_count = currentCount;

      plain.sub_total = Number((currentCount * finalPrice).toFixed(2));

      purePrice += plain.sub_total;
      finalItems.push(plain);
    }
    if (updates.length > 0) {
      Promise.all(updates).catch(err => console.error("Basket updated error", err));
    }

    let deliveryFee = 0;

    if (purePrice > 0) {
      deliveryFee = purePrice >= 150 ? 0 : 10;
    }
    const delivery_is_enabled = purePrice >= 50;

    const total_price = Number((purePrice + (delivery_is_enabled ? deliveryFee : 0)).toFixed(2));

    return {
      items: finalItems,
      delivery_is_enabled,
      delivery: deliveryFee,
      total_price: total_price
    }
  }
}

