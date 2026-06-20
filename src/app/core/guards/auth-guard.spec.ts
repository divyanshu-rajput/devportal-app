import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable } from 'rxjs';
import { authGuard } from './auth-guard';
import { AuthService } from '../services/auth';

describe('authGuard', () => {
  const route = {} as Parameters<typeof authGuard>[0];
  const state = {} as Parameters<typeof authGuard>[1];

  function runGuard(auth: Partial<AuthService>) {
    TestBed.configureTestingModule({
      providers: [
        { provide: AuthService, useValue: auth },
        {
          provide: Router,
          useValue: {
            createUrlTree: (commands: string[]) => ({ toString: () => commands.join('/') }) as UrlTree,
          },
        },
      ],
    });
    return TestBed.runInInjectionContext(() => {
      const result = authGuard(route, state);
      return isObservable(result) ? firstValueFrom(result) : Promise.resolve(result);
    });
  }

  it('allows authenticated users', async () => {
    const allowed = await runGuard({
      waitForSession: async () => ({ uid: 'u1' }) as never,
      isAwaitingEmailVerification: () => false,
    });
    expect(allowed).toBe(true);
  });

  it('redirects unverified users', async () => {
    const tree = await runGuard({
      waitForSession: async () => null,
      isAwaitingEmailVerification: () => true,
    });
    expect(String(tree)).toContain('verify-email');
  });

  it('redirects signed-out users to login', async () => {
    const tree = await runGuard({
      waitForSession: async () => null,
      isAwaitingEmailVerification: () => false,
    });
    expect(String(tree)).toContain('login');
  });
});
