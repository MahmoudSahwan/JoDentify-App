import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
// (جديد) 1. استدعاء الأدوات الجديدة
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { TranslateHttpLoader } from '@ngx-translate/http-loader';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { provideAnimations } from '@angular/platform-browser/animations';

// (هنا بنفترض إن اسم المسارات عندك appRoutes، لو اسمها routes بس، غيرها)
import { appRoutes as routes } from './app.routes'; 
// (جديد) 2. استدعاء الحارس (بتاعك إنت)
import { authInterceptor } from './core/interceptors/auth'; // (ده الملف بتاعك)

export function HttpLoaderFactory(http: HttpClient) {
  return new TranslateHttpLoader(http, './assets/i18n/', '.json');
}

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    
    // --- (هنا التصليح النهائي) ---
    // (غيرنا provideHttpClient() العادية)
    provideHttpClient(
      withInterceptors([authInterceptor]) // (ضفنا الحارس بتاعك هنا)
    ),
    // --- (نهاية التصليح) ---

    provideAnimations(),

    importProvidersFrom(
      TranslateModule.forRoot({
        loader: {
          provide: TranslateLoader,
          useFactory: HttpLoaderFactory,
          deps: [HttpClient],
        },
      })
    ),
  ],
};