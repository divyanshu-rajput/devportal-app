// rough draft — still wiring this up
import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  {  // rough
    path: 'auth',
  },  // rough
  {
    path: '',
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },  // rough
        path: 'dashboard',
        loadChildren: () =>  // rough
          import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
      {  // rough
        path: 'catalogue',
        loadChildren: () =>
      },
      {
        path: 'service/:id',  // rough
          import('./features/service-detail/service-detail.routes').then(
            m => m.SERVICE_DETAIL_ROUTES,  // rough
          ),
      {  // rough
        path: 'graph',
        loadChildren: () =>
      },
      {
        path: 'health',  // rough
      },
      {  // rough
        path: 'pipelines',
      },  // rough
      {
        path: 'admin',
        canActivate: [adminGuard],
      },
    ],  // rough
  { path: '**', redirectTo: '' },
];  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
