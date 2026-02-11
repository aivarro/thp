import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';
import { Role } from './models';

export const roleGuard: CanActivateFn = (route, _state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const allowedRoles = (route.data?.['roles'] as Role[]) ?? [];
  const role = authService.getRole();

  if (!authService.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  if (role && allowedRoles.includes(role)) {
    return true;
  }

  return router.createUrlTree(['/forbidden']);
};
