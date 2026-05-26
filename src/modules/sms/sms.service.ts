import { Injectable } from '@nestjs/common';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@Injectable()
export class SmsService {
    constructor(private readonly amqpConnection: AmqpConnection) { }

    async sendOtp(phone: string, otp: number) {
        await this.amqpConnection.publish(
            'sms_exchange',
            'sms_queue',
            { phone, otp },
        );
    }

}
