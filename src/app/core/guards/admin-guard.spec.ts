import { TestBed } from '@angular/core/testing';
import { Router, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable } from 'rxjs';
import { adminGuard } from './admin-guard';
import { AuthService } from '../services/auth';

describe('adminGuard', () => {
  const route = {} as Parameters<typeof adminGuard>[0];
  const state = {} as Parameters<typeof adminGuard>[1];

  function runGuard(user: { role: string } | null) {
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AuthService,
          useValue: { waitForSession: async () => user as never },
        },
        {
          provide: Router,
          useValue: {
            createUrlTree: (commands: string[]) => ({ toString: () => commands.join('/') }) as UrlTree,
          },
        },
      ],
    });
    return TestBed.runInInjectionContext(() => {
      const result = adminGuard(route, state);
      return isObservable(result) ? firstValueFrom(result) : Promise.resolve(result);
    });
  }

  it('allows admins', async () => {
    expect(await runGuard({ role: 'admin' })).toBe(true);
  });

  it('redirects non-admins to dashboard', async () => {
    const tree = await runGuard({ role: 'developer' });
    expect(String(tree)).toContain('dashboard');
  });
});
