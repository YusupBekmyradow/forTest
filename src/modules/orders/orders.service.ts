import { BadRequestException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { Order } from './entities/order.entity';
import { Good } from '../goods/entities/good.entity';
import { Basket } from '../basket/entities/basket.entity';
import { Sequelize } from 'sequelize-typescript';
import { OrderItem } from './entities/order-item.entity';
import { BasketService } from '../basket/basket.service';
import { errorResponse, successResponse } from 'src/helpers/responseFunctions';
import { HttpStatuses } from 'src/helpers/httpStatuses.enum';
import { Op } from 'sequelize';
import { User } from '../user/entities/user.entity';
import { OrderStatus } from 'src/enums/orderStatuses.enum';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Order) private orderRepository: typeof Order,
    @InjectModel(OrderItem) private itemRepo: typeof OrderItem,
    @InjectModel(Good) private goodRepository: typeof Good,
    @InjectModel(Basket) private basketRepository: typeof Basket,
    private basketService: BasketService,
    @InjectConnection() private sequelize: Sequelize,
  ) { }

  async checkout(user_guid: string, address: string) {
    const transaction = await this.sequelize.transaction();
    try {
      const basket = await this.basketService.getUpdatedBasketResponse(user_guid);

      if (!basket || basket.items.length === 0) {
        await transaction.rollback();
        throw new NotFoundException('messages.ORDER.EMPTY_BASKET');
      }

      if (!basket.delivery_is_enabled) {
        await transaction.rollback();
        throw new BadRequestException('messages.ORDER.MIN_PRICE_LIMIT');;
      }

      const order = await this.orderRepository.create({
        user_guid,
        order_number: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        total_price: basket.total_price,
        delivery_fee: basket.delivery,
        address: address,
        status: 'PENDING'
      } as any, { transaction });

      for (const item of basket.items) {
        const good = await this.goodRepository.findByPk(item.good_guid, {
          transaction,
          lock: transaction.LOCK.UPDATE
        });

        if (!good || good.goods_count < item.get_goods_count) {
          await transaction.rollback();
          throw new BadRequestException(`messages.ORDER.NOT_FOUND`);
        }

        await this.itemRepo.create({
          order_guid: order.guid,
          good_guid: item.good_guid,
          count: item.get_goods_count,
          price_at_time: Number(item.sub_total / item.get_goods_count).toFixed(2),
          sub_total: item.sub_total
        } as any, { transaction });

        good.goods_count -= item.get_goods_count;
        await good.save({ transaction });
      }

      await this.basketRepository.destroy({ where: { user_guid }, transaction });

      await transaction.commit();

      return successResponse(HttpStatuses.CREATED, order, 'Order created successfully')
    } catch (error: any) {
      if (transaction) await transaction.rollback();
      if (error instanceof NotFoundException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('messages.ORDER.CREATING_ERROR');

    }
  }


  async getAllOrdersforAdmin(page: number = 1, limit: number = 10, status: string) {
    try {
      const offset = (page - 1) * limit;

      const whereClause: any = {};
      if (status) {
        whereClause.status = status;
      }

      const { rows: orders, count: totalItems } = await this.orderRepository.findAndCountAll({
        where: whereClause,
        limit,
        offset,
        distinct: true,
        include: [
          {
            model: User,
            attributes: ['guid', 'name', 'phone']
          },
          {
            model: OrderItem,
            include: [{
              model: Good,
              attributes: ['guid', 'name', 'images_path']
            }]
          }
        ],
        order: [['createdAt', 'DESC']],
      })

      const response = {
        items: orders,
        totalItems: totalItems,
        totalPages: Math.ceil(totalItems / limit),
        currentPage: page,
        itemsPerPage: limit,
      };

      return successResponse(HttpStatuses.OK, response, 'All orders retrieved for admin');
    } catch (error: any) {
      throw new InternalServerErrorException('messages.ORDER.FETCHING_ERROR');
    }
  }



  async getUserOrder(user_guid: string) {
    try {
      const orders = await this.orderRepository.findAll({
        where: { user_guid },
        include: [
          {
            model: OrderItem,
            attributes: ['count', 'price_at_time', 'sub_total'],
            include: [{
              model: Good,
              attributes: ['guid', 'name', 'images_path', 'goods_code']
            }]
          }
        ],
        order: [['createdAt', 'DESC']],
      });
      if (!orders || orders.length === 0) {
        throw new NotFoundException('messages.ORDER.HISTORY_NOT_FOUND');
      }

      return successResponse(HttpStatuses.OK, orders, 'User order history retrieved');
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.ORDER.FETCHING_ERROR');
    }
  }


  async updateOrderStatus(order_guid: string, newStatus: OrderStatus) {
    const transaction = await this.sequelize.transaction();
    try {
      const order = await this.orderRepository.findByPk(order_guid, {
        include: [
          {
            model: OrderItem,
            as: 'items'
          }],
        transaction
      });

      if (!order) {
        await transaction.rollback();
        throw new NotFoundException('messages.ORDER.NOT_FOUND');
      }


      if (newStatus === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED) {
        for (const item of order.items) {
          await this.goodRepository.increment('goods_count', {
            by: item.count,
            where: { guid: item.good_guid },
            transaction
          });
        }
      }

      await order.update({ status: newStatus }, { transaction });
      await transaction.commit();

      return successResponse(HttpStatuses.OK, order, `Order status updated to ${newStatus}`);
    } catch (error: any) {
      if (transaction) await transaction.rollback();
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('messages.ORDER.STATUS_UPDATE_ERROR');
    }
  }
}

