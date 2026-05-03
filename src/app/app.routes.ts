import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth-guard';
import { adminGuard } from './core/guards/admin-guard';

export const routes: Routes = [
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES),
  },
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadChildren: () =>
          import('./features/dashboard/dashboard.routes').then(m => m.DASHBOARD_ROUTES),
      },
      {
        path: 'catalogue',
        loadChildren: () =>
          import('./features/catalogue/catalogue.routes').then(m => m.CATALOGUE_ROUTES),
      },
      {
        path: 'service/:id',
        loadChildren: () =>
          import('./features/service-detail/service-detail.routes').then(
            m => m.SERVICE_DETAIL_ROUTES,
          ),
      },
      {
        path: 'graph',
        loadChildren: () =>
          import('./features/dependency-graph/graph.routes').then(m => m.GRAPH_ROUTES),
      },
      {
        path: 'health',
        loadChildren: () => import('./features/health/health.routes').then(m => m.HEALTH_ROUTES),
      },
      {
        path: 'pipelines',
        loadChildren: () => import('./features/cicd/cicd.routes').then(m => m.CICD_ROUTES),
      },
      {
        path: 'admin',
        loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES),
        canActivate: [adminGuard],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
