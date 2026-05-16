import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly loading = signal(false);
  readonly googleLoading = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    displayName: ['', [Validators.required]],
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
    const { email, password, displayName } = this.form.getRawValue();

    try {
      const { emailSent } = await this.auth.register(email, password, displayName);
      await this.router.navigate(['/auth/verify-email'], {
        queryParams: { email, emailSent: emailSent ? '1' : '0' },
      });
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
