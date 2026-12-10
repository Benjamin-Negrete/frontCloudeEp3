import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { switchMap } from 'rxjs';
import { isOidcConfigured } from './auth.config';
import { AuthService } from './services/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const url = new URL(request.url, window.location.origin);
  const isHospitalApi =
    url.origin === window.location.origin ||
    (url.hostname === 'localhost' && ['8080', '8081', '8082'].includes(url.port));

  if (!isHospitalApi) {
    return next(request);
  }

  if (!isOidcConfigured) {
    const authService = inject(AuthService);
    const token = authService.getToken();
    if (!token) return next(request);
    return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }));
  }

  const oidc = inject(OidcSecurityService);
  return oidc.getAccessToken().pipe(
    switchMap((token) => {
      if (!token) {
        return next(request);
      }
      return next(request.clone({
        setHeaders: { Authorization: `Bearer ${token}` },
      }));
    }),
  );
};
