import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAuth, withAppInitializerAuthCheck } from 'angular-auth-oidc-client';
import { routes } from './app.routes';
import { isOidcConfigured, oidcConfiguration } from './auth.config';
import { authInterceptor } from './auth.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideAuth(
      { config: oidcConfiguration },
      ...(isOidcConfigured ? [withAppInitializerAuthCheck()] : []),
    ),
    provideHttpClient(withInterceptors([authInterceptor])),
  ]
};
