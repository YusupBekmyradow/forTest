import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import type { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
    private readonly logger = new Logger('HTTP');

    use(req: Request, res: Response, next: NextFunction): void {
        const { method, originalUrl } = req;
        const start = Date.now();

        res.on('finish', () => {
            const { statusCode } = res;
            const ms = Date.now() - start;
            const color =
                statusCode >= 500 ? '\x1b[31m' // kırmızı
                    : statusCode >= 400 ? '\x1b[33m' // sarı
                        : statusCode >= 200 ? '\x1b[32m' // yeşil
                            : '\x1b[36m'; // cyan
            const reset = '\x1b[0m';

            this.logger.log(
                `${color}${method}${reset} ${originalUrl} → ${color}${statusCode}${reset} (${ms}ms)`,
            );
        });

        next();
    }
}
