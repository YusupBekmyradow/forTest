import { ExceptionFilter, Catch, ArgumentsHost, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { I18nContext } from 'nestjs-i18n';

@Catch()
export class I18nExceptionFilter implements ExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const i18n = I18nContext.current(host);

    const status = exception instanceof HttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;
    const exceptionResponse = exception instanceof HttpException ? exception.getResponse() : null;

    let message = exception.message || 'Internal server error';

    if (exceptionResponse && typeof exceptionResponse === 'object') {
      const nestMessage = (exceptionResponse as any).message;
      message = Array.isArray(nestMessage) ? nestMessage[0] : nestMessage;
    }

    try {
      // 🛠️ ÇÖZÜM BURADA DOSTUM: Sadece 'messages.' ile başlayan gerçek i18n anahtarlarını çeviriyoruz.
      // Böylece sistem hataları veya tarih içeren metinler buraya takılıp sistemi kilitlemeyecek.
      if (message && typeof message === 'string' && message.startsWith('messages.')) {
        message = i18n?.translate(message) || message;
      }
    } catch (e) {
      // Çeviri esnasında bir sorun olursa ham mesaj kalsın
    }

    response.status(status).json({
      statusCode: status,
      data: null,
      message: message,
    });
  }
}