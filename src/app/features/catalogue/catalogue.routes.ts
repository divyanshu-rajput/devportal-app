import { Routes } from '@angular/router';
import { CatalogueList } from './pages/catalogue-list/catalogue-list';
import { ServiceRegister } from './pages/service-register/service-register';

export const CATALOGUE_ROUTES: Routes = [
  { path: '', component: CatalogueList },
  { path: 'register', component: ServiceRegister },
];
