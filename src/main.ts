import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { join } from 'path';
import { LoggerInterceptor } from './common/interceptors/logger.interceptor';
import { ResponseInterceptor } from './common/interceptors/response.interceptor';
import * as express from 'express';
import cookieParser from 'cookie-parser';
import { LanguageInterceptor } from './interceptors/language.interceptor';
import { I18nExceptionFilter } from './common/filters/i18n-exception.filter';

const moment = require('moment-timezone');
Date.prototype.toJSON = function () {
  return require('moment')(this).tz('Asia/Ashgabat').format('YYYY-MM-DD HH:mm:ss');
};


async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug', 'verbose'],
  });
  app.use(cookieParser());
  app.setGlobalPrefix('api');
  app.use('/uploads', express.static(join(process.cwd(), 'uploads')));
  app.useGlobalInterceptors(new LoggerInterceptor());
  app.useGlobalInterceptors(new ResponseInterceptor());
  app.useGlobalInterceptors(new LanguageInterceptor());
  app.useGlobalFilters(new I18nExceptionFilter());

  app.enableCors({
    origin: true,
    credentials: true,
    exposedHeaders: ['Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('City Directory API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addTag('Document')
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        name: 'JWT',
        description: 'Enter JWT token',
        in: 'header',
      },
      'bearerAuth',
    ) 
    .build();


  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document);



  const port = process.env.PORT || 3000;
  await app.listen(port);


  console.log(` Application is running on: http://localhost:${port}/docs`);
}
bootstrap()
