import { SequelizeModuleOptions } from '@nestjs/sequelize';
import { Dialect } from 'sequelize';
import { User } from 'src/modules/user/entities/user.entity';
import { Category } from 'src/modules/category/entities/category.entity';
import { Good } from 'src/modules/goods/entities/good.entity';
import { SubCategory } from 'src/modules/sub-category/entities/sub-category.entity';
import { InSubcategory } from 'src/modules/in_subcategory/entities/in_subcategory.entity';
import { Basket } from 'src/modules/basket/entities/basket.entity';
import { Favorite } from 'src/modules/favorite/entities/favorite.entity';
import { Order } from 'src/modules/orders/entities/order.entity';
import { Brend } from 'src/modules/brends/entities/brend.entity';
import { OrderItem } from 'src/modules/orders/entities/order-item.entity';

export const databaseConfig = (): SequelizeModuleOptions => {
  const isDev = process.env.NODE_ENV === 'dev';

  const dialect = (
    (isDev ? process.env.LOCAL_DB_DIALECT : process.env.REMOTE_DB_DIALECT) || 'postgres'
  ) as Dialect;

  return {
    dialect,
    host: (isDev ? process.env.LOCAL_DB_HOST : process.env.REMOTE_DB_HOST) || 'localhost',
    port: Number(
      (isDev ? process.env.LOCAL_DB_PORT : process.env.REMOTE_DB_PORT) || 5432,
    ),
    username: (isDev
      ? process.env.LOCAL_DB_USERNAME
      : process.env.REMOTE_DB_USERNAME) || 'postgres',
    password: (isDev
      ? process.env.LOCAL_DB_PASSWORD
      : process.env.REMOTE_DB_PASSWORD) || '',
    database: (isDev ? process.env.LOCAL_DB_NAME : process.env.REMOTE_DB_NAME) || 'postgres',
    autoLoadModels: true,
    synchronize: true,
    sync: { alter: true },
    logging: false,
    models: [Category, User, SubCategory, InSubcategory, Good, Basket, Favorite, Order, Brend, OrderItem],

    timezone: '+05:00',
    dialectOptions: {
      useUTC: false,
      dateStrings: true,
      typeCast: true,
      options: "-c timezone=Asia/Ashgabat"
    },
  };
}


export const redisConfig = () => {
  const isDev = process.env.NODE_ENV === 'dev';

  return {
    host: (isDev ? process.env.REDIS_HOST : 'localhost'),
    port: Number(process.env.REDIS_PORT || 6379),
    password: process.env.REDIS_PASSWORD || '',
  };
};

export const rabbitConfig = () => {
  console.log('RABBIT_USER:', process.env.RABBIT_USER);
  const user = process.env.RABBIT_USER || 'guest';
  const pass = process.env.RABBIT_PASS || 'guest';
  const host = process.env.RABBIT_HOST || 'localhost';
  const port = process.env.RABBIT_PORT || '5672';

  return {
    uri: `amqp://${user}:${pass}@${host}:${port}`,
  };
};
