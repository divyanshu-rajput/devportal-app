import { Injectable, inject, Injector, computed, signal, runInInjectionContext } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import { Auth, authState } from '@angular/fire/auth';
import {
  GoogleAuthProvider,
  User as FirebaseUser,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  reload,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
} from 'firebase/auth';
import { Firestore, doc, docSnapshots, getDoc, setDoc, Timestamp } from '@angular/fire/firestore';
import { of, switchMap, map, catchError, Observable } from 'rxjs';
import { User as AppUser, UserRole } from '../../shared/models/user.model';
import { environment } from '../../../environments/environment';

export type GoogleSignInMode = 'popup' | 'redirect';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private auth = inject(Auth);
  private firestore = inject(Firestore);
  private router = inject(Router);
  private injector = inject(Injector);

  private readonly redirectError = signal<string | null>(null);

  /**
   * App profile from Firestore. Unverified password users stay signed in
   * at Firebase Auth but have no profile access (enforced by Firestore rules).
   */
  readonly currentUser = toSignal<AppUser | null | undefined>(
    authState(this.auth).pipe(
      switchMap(fbUser => this.watchProfile(fbUser)),
    ),
    { initialValue: undefined },
  );

  readonly isAuthenticated = computed(() => !!this.currentUser());
  readonly role = computed<UserRole | null>(() => this.currentUser()?.role ?? null);

  /** Firebase Auth UID (available even before Firestore profile exists). */
  get firebaseUid(): string | null {
    return this.auth.currentUser?.uid ?? null;
  }

  consumeRedirectError(): string | null {
    const message = this.redirectError();
    this.redirectError.set(null);
    return message;
  }

  /** App startup: finish Google redirect and sync profile when allowed. */
  async bootstrapAuth(): Promise<void> {
    await this.auth.authStateReady();

    try {
      const result = await getRedirectResult(this.auth);
      if (result?.user) {
        await this.ensureProfile(result.user);
        return;
      }
    } catch (e) {
      this.redirectError.set(this.mapError(e));
      return;
    }

    const fbUser = this.auth.currentUser;
    if (!fbUser || this.isUnverifiedPasswordUser(fbUser)) return;

    try {
      await this.ensureProfile(fbUser);
    } catch (e) {
      if (!environment.production) console.error('Session bootstrap failed:', e);
      this.redirectError.set(this.mapError(e));
    }
  }

  isAwaitingEmailVerification(): boolean {
    const fbUser = this.auth.currentUser;
    return !!fbUser && this.isUnverifiedPasswordUser(fbUser);
  }

  pendingVerificationEmail(): string | null {
    return this.isAwaitingEmailVerification() ? (this.auth.currentUser?.email ?? null) : null;
  }

  /** For auth pages: already in → dashboard; unverified → verify-email. */
  async resolvePostAuthRoute(): Promise<'dashboard' | 'verify-email' | null> {
    const user = await this.waitForSession();
    if (user) return 'dashboard';
    if (this.isAwaitingEmailVerification()) return 'verify-email';
    return null;
  }

  /** Auth + verified profile. Unverified / signed-out → null. */
  async waitForSession(): Promise<AppUser | null> {
    await this.auth.authStateReady();
    const fbUser = this.auth.currentUser;
    if (!fbUser || this.isUnverifiedPasswordUser(fbUser)) return null;

    try {
      return await this.ensureProfile(fbUser);
    } catch (e) {
      if (!environment.production) console.error('waitForSession failed:', e);
      return null;
    }
  }

  /** Returns whether the user still needs email verification (UX routing only). */
  async login(email: string, password: string): Promise<'ok' | 'needs_verification'> {
    const cred = await signInWithEmailAndPassword(this.auth, email, password);
    if (this.isUnverifiedPasswordUser(cred.user)) return 'needs_verification';
    await this.ensureProfile(cred.user);
    return 'ok';
  }

  /** Popup first; fall back to redirect only if the popup is blocked. */
  async loginWithGoogle(): Promise<GoogleSignInMode> {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });

    try {
      const cred = await signInWithPopup(this.auth, provider);
      await this.ensureProfile(cred.user);
      return 'popup';
    } catch (e) {
      const code = (e as { code?: string })?.code ?? '';
      if (code.includes('popup-blocked')) {
        await signInWithRedirect(this.auth, provider);
        return 'redirect';
      }
      throw e;
    }
  }

  /**
   * Creates the Auth user and sends verification mail.
   * Account creation is separate from email delivery — rate limits on send
   * still leave the user able to verify later.
   */
  async register(
    email: string,
    password: string,
    displayName: string,
  ): Promise<{ emailSent: boolean }> {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);
    await updateProfile(cred.user, { displayName });

    try {
      await sendEmailVerification(cred.user);
      return { emailSent: true };
    } catch {
      return { emailSent: false };
    }
  }

  async resendVerificationEmail(): Promise<void> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    if (!user) throw { code: 'auth/no-current-user' };
    if (user.emailVerified) throw { code: 'auth/email-already-verified' };
    await sendEmailVerification(user);
  }

  async reloadAndCompleteVerification(): Promise<AppUser | null> {
    await this.auth.authStateReady();
    const user = this.auth.currentUser;
    if (!user) return null;

    await reload(user);
    if (this.isUnverifiedPasswordUser(user)) return null;

    // Rules read email_verified from the ID token — refresh after verify
    await user.getIdToken(true);
    return this.ensureProfile(user);
  }

  async logout(): Promise<void> {
    await signOut(this.auth);
    await this.router.navigate(['/auth/login']);
  }

  /** Password provider and not yet verified (Google is always verified). */
  private isUnverifiedPasswordUser(fbUser: FirebaseUser): boolean {
    const usesPassword = fbUser.providerData.some(p => p.providerId === 'password');
    return usesPassword && !fbUser.emailVerified;
  }

  private watchProfile(fbUser: FirebaseUser | null): Observable<AppUser | null> {
    if (!fbUser) return of(null);
    if (this.isUnverifiedPasswordUser(fbUser)) return of(null);

    return runInInjectionContext(this.injector, () => {
      const ref = doc(this.firestore, 'users', fbUser.uid);
      return docSnapshots(ref).pipe(
        map(snap =>
          snap.exists() ? ({ ...snap.data(), uid: snap.id } as AppUser) : null,
        ),
        catchError(err => {
          if (!environment.production) console.error('User profile listener error:', err);
          return of(null);
        }),
      );
    });
  }

  /** Load or create Firestore profile. Access is enforced by security rules. */
  private async ensureProfile(fbUser: FirebaseUser): Promise<AppUser> {
    return runInInjectionContext(this.injector, async () => {
      const userRef = doc(this.firestore, 'users', fbUser.uid);
      const existing = await getDoc(userRef);
      if (existing.exists()) {
        return { ...existing.data(), uid: existing.id } as AppUser;
      }

      const newUser: AppUser = {
        uid: fbUser.uid,
        email: fbUser.email ?? '',
        displayName: fbUser.displayName ?? fbUser.email ?? 'User',
        role: 'viewer',
        teamId: '',
        avatarUrl: fbUser.photoURL ?? '',
        isOnCall: false,
        createdAt: Timestamp.now(),
      };

      await setDoc(userRef, newUser);
      return newUser;
    });
  }

  mapError(e: unknown): string {
    if (!environment.production) console.error('Auth error:', e);
    const code = (e as { code?: string })?.code ?? '';

    if (code.includes('invalid-credential') || code.includes('wrong-password')) {
      return 'Invalid email or password.';
    }
    if (code.includes('user-not-found')) return 'No account found with this email.';
    if (code.includes('too-many-requests')) {
      return 'Too many attempts. Wait a bit, then try again.';
    }
    if (code.includes('network-request-failed')) {
      return 'Network error. Check your connection and try again.';
    }
    if (code.includes('no-current-user')) {
      return 'Sign in again to resend the verification email.';
    }
    if (code.includes('email-already-verified')) {
      return 'This email is already verified. You can sign in now.';
    }
    if (code.includes('email-already-in-use')) return 'That email is already registered.';
    if (code.includes('weak-password')) return 'Password must be at least 6 characters.';
    if (code.includes('configuration-not-found')) {
      return 'Firebase Authentication is not enabled in the Firebase Console.';
    }
    if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) {
      return 'Sign-in was cancelled.';
    }
    if (code.includes('popup-blocked')) {
      return 'Pop-up was blocked. Allow pop-ups for this site and try again.';
    }
    if (code.includes('account-exists-with-different-credential')) {
      return 'An account already exists with this email. Sign in with email and password instead.';
    }
    if (code.includes('unauthorized-domain')) {
      return 'This domain is not authorized for Google sign-in. Add localhost in Firebase Console.';
    }
    if (code.includes('permission-denied')) {
      return 'Access denied. If you just verified your email, wait a moment and try again.';
    }
    return 'Something went wrong. Please try again.';
  }
}
