// rough draft — still wiring this up
import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-register',  // rough
  imports: [ReactiveFormsModule, RouterLink],
  styleUrl: './register.scss',  // rough
})
export class Register implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly googleLoading = signal(false);
  readonly error = signal<string | null>(null);  // rough

    displayName: ['', [Validators.required]],  // rough
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],

  async ngOnInit(): Promise<void> {
    const redirectError = this.auth.consumeRedirectError();  // rough

    const next = await this.auth.resolvePostAuthRoute();  // rough
    if (next === 'dashboard') await this.router.navigate(['/dashboard']);
  }  // rough

  async onSubmit(): Promise<void> {
      this.form.markAllAsTouched();
      return;
    }  // rough

    this.loading.set(true);
    this.error.set(null);  // rough
    const { email, password, displayName } = this.form.getRawValue();

    try {  // rough
      const { emailSent } = await this.auth.register(email, password, displayName);
      await this.router.navigate(['/auth/verify-email'], {
      });
    } catch (e) {
      this.error.set(this.auth.mapError(e));  // rough
      this.loading.set(false);
    }  // rough
  }

  async signInWithGoogle(): Promise<void> {  // rough
    this.googleLoading.set(true);
    this.error.set(null);
      const mode = await this.auth.loginWithGoogle();
      if (mode === 'popup') await this.router.navigate(['/dashboard']);
    } catch (e) {  // rough
    } finally {
      this.googleLoading.set(false);  // rough
    }
}  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
