import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, exhaustMap, map, of, switchMap, tap, withLatestFrom } from 'rxjs';
import { CatalogueActions } from './catalogue.actions';
import { ServiceRegistryService } from '../../core/services/service-registry';
import { CataloguePageCursorService } from '../../core/services/catalogue-page-cursor.service';
import { firebaseErrorMessage } from '../../shared/utils/firebase-error.util';
import { selectCataloguePageRequest } from './catalogue.selectors';

@Injectable()
export class CatalogueEffects {
  private actions$ = inject(Actions);
  private registry = inject(ServiceRegistryService);
  private cursors = inject(CataloguePageCursorService);
  private store = inject(Store);
  private snackBar = inject(MatSnackBar);
  private router = inject(Router);

  loadAllServices$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogueActions.loadAllServices),
      exhaustMap(() =>
        this.registry.getAllServices().pipe(
          map(services => CatalogueActions.loadAllServicesSuccess({ services })),
          catchError(err =>
            of(
              CatalogueActions.loadAllServicesFailure({
                error: firebaseErrorMessage(err, 'Load failed'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  loadCataloguePage$ = createEffect(() =>
    this.actions$.pipe(
      ofType(
        CatalogueActions.loadCataloguePage,
        CatalogueActions.setFilter,
        CatalogueActions.setSearchQuery,
        CatalogueActions.clearFilters,
        CatalogueActions.setPage,
      ),
      tap(action => {
        const type = action.type;
        if (
          type === CatalogueActions.setFilter.type ||
          type === CatalogueActions.setSearchQuery.type ||
          type === CatalogueActions.clearFilters.type
        ) {
          this.cursors.reset();
        } else if (
          type === CatalogueActions.setPage.type &&
          'page' in action &&
          action.page === 1
        ) {
          this.cursors.reset();
        }
      }),
      withLatestFrom(this.store.select(selectCataloguePageRequest)),
      switchMap(([, request]) =>
        this.registry.fetchCataloguePage(request).pipe(
          map(({ services, totalCount }) =>
            CatalogueActions.loadCataloguePageSuccess({ services, totalCount }),
          ),
          catchError(err =>
            of(
              CatalogueActions.loadCataloguePageFailure({
                error: firebaseErrorMessage(err, 'Could not load catalogue'),
              }),
            ),
          ),
        ),
      ),
    ),
  );

  reloadPageAfterRegister$ = createEffect(() =>
    this.actions$.pipe(
      ofType(CatalogueActions.registerServiceSuccess),
      map(() => CatalogueActions.loadCataloguePage()),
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
