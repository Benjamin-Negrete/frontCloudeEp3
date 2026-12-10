import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { OidcSecurityService } from 'angular-auth-oidc-client';
import { map, of, switchMap, take } from 'rxjs';
import { isOidcConfigured } from './auth.config';
import { AuthService } from './services/auth.service';

export const authGuard: CanActivateFn = (route) => {
  const requiredRoles = route.data['roles'] as string[] | undefined;

  if (!isOidcConfigured) {
    const authService = inject(AuthService);
    const router = inject(Router);
    const role = authService.getRole();
    if (!requiredRoles?.length || requiredRoles.includes(role)) {
      return true;
    }
    return router.createUrlTree(['/dashboard']);
  }

  const oidc = inject(OidcSecurityService);
  return oidc.isAuthenticated$.pipe(
    take(1),
    switchMap(({ isAuthenticated }) => {
      if (!isAuthenticated) {
        oidc.authorize();
        return of(false);
      }

      if (!requiredRoles?.length) {
        return of(true);
      }

      return oidc.getPayloadFromAccessToken().pipe(
        map((payload: { roles?: string[] } | null) =>
          requiredRoles.some((role) => payload?.roles?.includes(role)),
        ),
      );
    }),
  );
};
