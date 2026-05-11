import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { from, map } from 'rxjs';
import { AuthService } from '../services/auth';

export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  return from(auth.waitForSession()).pipe(
    map(user => (user?.role === 'admin' ? true : router.createUrlTree(['/dashboard']))),
  );
};
