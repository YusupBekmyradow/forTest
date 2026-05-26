import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';
import { databaseConfig } from './config/database.config';
import { LoggerMiddleware } from './common/logger.middleware';
import { AuthModule } from './modules/auth/auth.module';
import { ThrottlerModule } from '@nestjs/throttler';
import { UserModule } from './modules/user/user.module';
import { CategoryModule } from './modules/category/category.module';
import { GoodsModule } from './modules/goods/goods.module';
import { SmsModule } from './modules/sms/sms.module';
import { RedisModule } from './modules/redis/redis.module';
import { AppRabbitMQModule } from './modules/rabbitmq/rabbitmq.module';
import { SubCategoryModule } from './modules/sub-category/sub-category.module';
import { InSubcategoryModule } from './modules/in_subcategory/in_subcategory.module';
import { UploadModule } from './modules/upload/upload.module';
import { FavoriteModule } from './modules/favorite/favorite.module';
import { OrdersModule } from './modules/orders/orders.module';
import { BasketModule } from './modules/basket/basket.module';
import { BrendsModule } from './modules/brends/brends.module';
import { AcceptLanguageResolver, HeaderResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import *as path from 'path';



@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    I18nModule.forRoot({
      fallbackLanguage: 'en',

      loaderOptions: {
        path: path.join(__dirname, '/i18n/'),
        watch: true,
      },

      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        HeaderResolver,
      ],
    }),
    SequelizeModule.forRootAsync({
      useFactory: () => databaseConfig(),
    }),
    ThrottlerModule.forRoot({
      throttlers: [
        {
          ttl: 60000,
          limit: 10,
        },
      ],
    }),
    AuthModule,
    UserModule,
    CategoryModule,
    SmsModule,
    RedisModule,
    AppRabbitMQModule,
    SubCategoryModule,
    InSubcategoryModule,
    GoodsModule,
    UploadModule,
    FavoriteModule,
    OrdersModule,
    BasketModule,
    BrendsModule
  ],
  controllers: [],
  providers: []
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes('*');
  }
}

