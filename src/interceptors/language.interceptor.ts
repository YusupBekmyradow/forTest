import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable()
export class LanguageInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const lang = request.headers['accept-language'] || 'tm';

    return next.handle().pipe(
      map((response) => {
        if (response && response.data) {
          response.data = this.deepFormat(response.data, lang);
        } else if (response) {
          response = this.deepFormat(response, lang);
        }
        return response;
      }),
    );
  }

  private deepFormat(obj: any, lang: string): any {
    if (!obj || typeof obj !== 'object') return obj;

    // 🛠️ 1. GÜVENLİK ÖNLEMİ: Eğer nesne bir Tarih (Date) nesnesiyse, onu tarama, olduğu gibi dön!
    if (obj instanceof Date) return obj;

    // Eğer bir dizi geldiyse (Örn: items dizisi) elemanlarını tek tek formatla
    if (Array.isArray(obj)) {
      return obj.map((item) => this.deepFormat(item, lang));
    }

    // Sequelize instance'ı ise düz objeye dönüştür
    let plain = typeof obj.toJSON === 'function' ? obj.toJSON() : { ...obj };

    // Çok dilli alanları dile göre sadeleştir
    if (plain.name && typeof plain.name === 'object') {
      plain.name = plain.name[lang] || plain.name['tm'] || '';
    }
    if (plain.description && typeof plain.description === 'object') {
      plain.description = plain.description[lang] || plain.description['tm'] || null;
    }

    // 🛠️ 2. GÜVENLİK ÖNLEMİ: Sadece 'plain' gerçekten bir nesneyse 'in' operatörünü kullan
    if (plain && typeof plain === 'object' && 'search_text' in plain) {
      delete plain.search_text;
    }

    // RECURSIVE KONTROL: Objenin altındaki diğer objeleri/dizileri de tara
    for (const key in plain) {
      // 🛠️ 3. GÜVENLİK ÖNLEMİ: Alt nesne bir Date nesnesi değilse içeriye sız
      if (plain[key] && typeof plain[key] === 'object' && !(plain[key] instanceof Date)) {
        plain[key] = this.deepFormat(plain[key], lang);
      }
    }

    return plain;
  }
}