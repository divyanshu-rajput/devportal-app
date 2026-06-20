import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth';

export async function redirectIfAuthenticated(
  auth: AuthService,
  router: Router,
): Promise<boolean> {
  const next = await auth.resolvePostAuthRoute();
  if (next === 'dashboard') {
    await router.navigate(['/dashboard']);
    return true;
  }
  if (next === 'verify-email') {
    await router.navigate(['/auth/verify-email']);
    return true;
  }
  return false;
}
