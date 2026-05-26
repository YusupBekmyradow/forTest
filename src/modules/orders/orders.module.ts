import { Module } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { SequelizeModule } from '@nestjs/sequelize';
import { Order } from './entities/order.entity';
import { Good } from '../goods/entities/good.entity';
import { OrderItem } from './entities/order-item.entity';
import { Basket } from '../basket/entities/basket.entity';
import { BasketModule } from '../basket/basket.module';
import { JwtModule } from '@nestjs/jwt';

@Module({
  imports: [
    SequelizeModule.forFeature([Order, Good, OrderItem, Basket])
    , BasketModule,JwtModule
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule { }
