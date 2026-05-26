import { Module } from '@nestjs/common';
import { SmsService } from './sms.service';
import { AppRabbitMQModule } from '../rabbitmq/rabbitmq.module';

@Module({
  imports: [
    AppRabbitMQModule, 
  ],
  providers: [SmsService],
  exports: [SmsService],
})
export class SmsModule { }
