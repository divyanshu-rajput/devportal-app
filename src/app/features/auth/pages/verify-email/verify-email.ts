import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';

@Component({
  selector: 'app-verify-email',
  imports: [RouterLink],
  templateUrl: './verify-email.html',
  styleUrl: './verify-email.scss',
})
export class VerifyEmail implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  readonly email = signal('');
  readonly hasSession = signal(false);
  readonly loading = signal(false);
  readonly checking = signal(false);
  readonly error = signal<string | null>(null);
  readonly success = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    const user = await this.auth.waitForSession();
    if (user) {
      await this.router.navigate(['/dashboard']);
      return;
    }

    const pendingEmail = this.auth.pendingVerificationEmail();
    if (pendingEmail) {
      this.email.set(pendingEmail);
      this.hasSession.set(true);
    } else {
      const queryEmail = this.route.snapshot.queryParamMap.get('email');
      if (queryEmail) this.email.set(queryEmail);
    }

    if (this.route.snapshot.queryParamMap.get('emailSent') === '0') {
      this.error.set(
        'Account created, but the verification email could not be sent (rate limit). Wait 15–30 minutes, then use Resend.',
      );
    }
  }

  async resend(): Promise<void> {
    if (!this.hasSession()) {
      this.error.set('Sign in with your email and password to resend the verification link.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      await this.auth.resendVerificationEmail();
      this.success.set('Verification email sent. Check inbox and spam.');
    } catch (e) {
      this.error.set(this.auth.mapError(e));
    } finally {
      this.loading.set(false);
    }
  }

  async continueAfterVerify(): Promise<void> {
    this.checking.set(true);
    this.error.set(null);
    this.success.set(null);

    try {
      const user = await this.auth.reloadAndCompleteVerification();
      if (user) {
        await this.router.navigate(['/dashboard']);
        return;
      }
      this.error.set('Email not verified yet. Open the link in your email, then try again.');
    } catch (e) {
      this.error.set(this.auth.mapError(e));
    } finally {
      this.checking.set(false);
    }
  }
}
