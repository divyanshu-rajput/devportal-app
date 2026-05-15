import { Routes } from '@angular/router';
import { AuthLayout } from '../../layout/auth-layout/auth-layout';
import { Login } from './pages/login/login';
import { Register } from './pages/register/register';
import { VerifyEmail } from './pages/verify-email/verify-email';

export const AUTH_ROUTES: Routes = [
  {
    path: '',
    component: AuthLayout,
    children: [
      { path: 'login', component: Login },
      { path: 'register', component: Register },
      { path: 'verify-email', component: VerifyEmail },
      { path: '', redirectTo: 'login', pathMatch: 'full' },
    ],
  },
];
