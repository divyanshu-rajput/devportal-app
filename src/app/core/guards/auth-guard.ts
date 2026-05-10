import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map } from 'rxjs';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return from(authService.waitForSession()).pipe(
    map(user => {
      if (user) return true;
      if (authService.isAwaitingEmailVerification()) {
        return router.createUrlTree(['/auth/verify-email']);
      }
      return router.createUrlTree(['/auth/login']);
    }),
  );
};
