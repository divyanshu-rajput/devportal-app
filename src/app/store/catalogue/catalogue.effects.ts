import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, exhaustMap, map, of, tap } from 'rxjs';
import { CatalogueActions } from './catalogue.actions';
import { ServiceRegistryService } from '../../core/services/service-registry';
import { firebaseErrorMessage } from '../../shared/utils/firebase-error.util';

@Injectable()
export class CatalogueEffects {
  private actions$ = inject(Actions);
  private registry = inject(ServiceRegistryService);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  loadServices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogueActions.loadServices),
      // Live Firestore listener never completes — ignore duplicate dispatches
      exhaustMap(() =>
        this.registry.getAllServices().pipe(
          map(services => CatalogueActions.loadServicesSuccess({ services })),
          catchError(err =>
            of(
              CatalogueActions.loadServicesFailure({
                error: firebaseErrorMessage(err, 'Load failed'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  registerService$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogueActions.registerService),
      exhaustMap(({ service }) =>
        this.registry.registerService(service).pipe(
          map(created => CatalogueActions.registerServiceSuccess({ service: created })),
          catchError(err =>
            of(
              CatalogueActions.registerServiceFailure({
                error: firebaseErrorMessage(err, 'Could not register service'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  registerSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CatalogueActions.registerServiceSuccess),
        tap(() => {
          this.snackBar.open('Service registered.', 'Close', { duration: 3000 });
          this.router.navigate(['/catalogue']);
        }),
      ),
    { dispatch: false },
  );

  registerFailure$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(CatalogueActions.registerServiceFailure),
        tap(({ error }) => {
          this.snackBar.open(error || 'Could not register service.', 'Close', { duration: 4000 });
        }),
      ),
    { dispatch: false },
  );
}
