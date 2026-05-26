import { Module, Global } from '@nestjs/common';
import Redis from 'ioredis';
import { redisConfig } from '../../config/database.config'

@Global()
@Module({
    providers: [
        {
            provide: 'REDIS_CLIENT',
            useFactory: () => {
                const config = redisConfig();
                return new Redis({
                    host: config.host,
                    port: config.port,
                    password: config.password,
                });
            },
        },
    ],
    exports: ['REDIS_CLIENT'],
})
export class RedisModule { }