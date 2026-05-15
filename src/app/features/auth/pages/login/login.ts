import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly loading = signal(false);
  readonly googleLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async ngOnInit(): Promise<void> {
    const redirectError = this.auth.consumeRedirectError();
    if (redirectError) this.error.set(redirectError);

    const next = await this.auth.resolvePostAuthRoute();
    if (next === 'dashboard') await this.router.navigate(['/dashboard']);
    else if (next === 'verify-email') await this.router.navigate(['/auth/verify-email']);
  }

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    const { email, password } = this.form.getRawValue();

    try {
      const result = await this.auth.login(email, password);
      if (result === 'needs_verification') {
        await this.router.navigate(['/auth/verify-email'], { queryParams: { email } });
        return;
      }
      await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.error.set(this.auth.mapError(e));
    } finally {
      this.loading.set(false);
    }
  }

  async signInWithGoogle(): Promise<void> {
    this.googleLoading.set(true);
    this.error.set(null);
    try {
      const mode = await this.auth.loginWithGoogle();
      if (mode === 'popup') await this.router.navigate(['/dashboard']);
    } catch (e) {
      this.error.set(this.auth.mapError(e));
    } finally {
      this.googleLoading.set(false);
    }
  }
}
