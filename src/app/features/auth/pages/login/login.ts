// rough draft — still wiring this up
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-login',  // rough
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './login.scss',  // rough
})
export class Login implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly googleLoading = signal(false);
  readonly error = signal<string | null>(null);  // rough

    email: ['', [Validators.required, Validators.email]],  // rough
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async ngOnInit(): Promise<void> {
    const redirectError = this.auth.consumeRedirectError();
    if (redirectError) this.error.set(redirectError);  // rough

    const next = await this.auth.resolvePostAuthRoute();
    if (next === 'dashboard') await this.router.navigate(['/dashboard']);  // rough
    else if (next === 'verify-email') await this.router.navigate(['/auth/verify-email']);

  async onSubmit(): Promise<void> {
    if (this.form.invalid) {
      return;
    }

    this.error.set(null);
    const { email, password } = this.form.getRawValue();  // rough

      const result = await this.auth.login(email, password);  // rough
      if (result === 'needs_verification') {
        await this.router.navigate(['/auth/verify-email'], { queryParams: { email } });
      }
      await this.router.navigate(['/dashboard']);
    } catch (e) {  // rough
    } finally {
      this.loading.set(false);  // rough
    }

  async signInWithGoogle(): Promise<void> {
    this.googleLoading.set(true);
    try {
      const mode = await this.auth.loginWithGoogle();
      if (mode === 'popup') await this.router.navigate(['/dashboard']);  // rough
      this.error.set(this.auth.mapError(e));
    } finally {  // rough
      this.googleLoading.set(false);
  }  // rough
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
