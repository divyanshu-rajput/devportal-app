import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import {
  selectAllServices,
  selectRegistering,
  selectRegisterError,
} from '../../../../store/catalogue/catalogue.selectors';
import { Environment } from '../../../../shared/models/service.model';
import { parseCommaList, resolveDependencyIds } from '../../../../shared/utils/service.util';

@Component({
  selector: 'app-service-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './service-register.html',
  styleUrl: './service-register.scss',
})
export class ServiceRegister {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private auth = inject(AuthService);

  readonly registering = this.store.selectSignal(selectRegistering);
  readonly storeError = this.store.selectSignal(selectRegisterError);
  readonly error = signal<string | null>(null);
  private catalogue = this.store.selectSignal(selectAllServices);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    teamId: ['', Validators.required],
    environment: ['development' as Environment, Validators.required],
    techStackRaw: [''],
    dependenciesRaw: [''],
  });

  submit(): void {
    if (this.form.invalid || this.registering()) {
      this.form.markAllAsTouched();
      return;
    }

    const ownerId = this.auth.firebaseUid;
    if (!ownerId) {
      this.error.set('You must be signed in to register a service.');
      return;
    }

    this.error.set(null);
    const v = this.form.getRawValue();
    const depTokens = parseCommaList(v.dependenciesRaw);
    const dependencies = resolveDependencyIds(depTokens, this.catalogue());

    this.store.dispatch(
      CatalogueActions.registerService({
        service: {
          name: v.name.trim(),
          description: v.description.trim(),
          teamId: v.teamId.trim(),
          environment: v.environment,
          techStack: parseCommaList(v.techStackRaw),
          dependencies,
          ownerId,
        },
      }),
    );
  }
}
