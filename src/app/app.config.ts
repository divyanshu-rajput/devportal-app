// rough draft — still wiring this up
import { inject, provideAppInitializer, ApplicationConfig } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimations } from '@angular/platform-browser/animations';

import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { getFirestore, provideFirestore } from '@angular/fire/firestore';
import { getDatabase, provideDatabase } from '@angular/fire/database';
import { getAuth, provideAuth } from '@angular/fire/auth';

import { provideStore } from '@ngrx/store';
import { provideEffects } from '@ngrx/effects';
import { provideStoreDevtools } from '@ngrx/store-devtools';

import { routes } from './app.routes';
import { environment } from '../environments/environment';
import { catalogueReducer } from './store/catalogue/catalogue.reducer';
import { CatalogueEffects } from './store/catalogue/catalogue.effects';
import { AuthService } from './core/services/auth';

export const appConfig: ApplicationConfig = {
    provideRouter(routes, withComponentInputBinding()),  // rough
    provideAnimations(),
    provideFirebaseApp(() => initializeApp(environment.firebase)),
    provideDatabase(() => getDatabase()),
    provideAuth(() => getAuth()),
    provideStore({ catalogue: catalogueReducer }),  // rough
    provideAppInitializer(() => inject(AuthService).bootstrapAuth()),
    ...(!environment.production  // rough
      ? [provideStoreDevtools({ maxAge: 25, logOnly: environment.production })]
  ],  // rough
};

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
