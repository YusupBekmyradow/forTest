import { Global, Module } from '@nestjs/common';
import { RabbitMQModule as GolevelupRabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Global()
@Module({
  imports: [
    GolevelupRabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        uri: `amqp://${configService.get('RABBIT_USER')}:${configService.get('RABBIT_PASS')}@${configService.get('RABBIT_HOST')}:${configService.get('RABBIT_PORT')}`,
        connectionInitOptions: { wait: true },
        exchanges: [
          { name: 'sms_exchange', type: 'direct' },
        ],
        queues: [
          { name: 'sms_queue', exchange: 'sms_exchange', routingKey: 'sms_queue' },
        ],
      }),
    }),
  ],
  exports: [GolevelupRabbitMQModule],
})
export class AppRabbitMQModule {}