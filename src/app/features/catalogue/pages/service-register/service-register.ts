import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import {
  selectRegistering,
  selectError,
} from '../../../../store/catalogue/catalogue.selectors';
import { Environment } from '../../../../shared/models/service.model';

@Component({
  selector: 'app-service-register',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './service-register.html',
  styleUrl: './service-register.scss',
})
export class ServiceRegister {
  private fb = inject(FormBuilder);
  private store = inject(Store);
  private auth = inject(AuthService);

  readonly registering = this.store.selectSignal(selectRegistering);
  readonly storeError = this.store.selectSignal(selectError);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    teamId: ['', Validators.required],
    environment: ['development' as Environment, Validators.required],
    techStackRaw: [''],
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
    this.store.dispatch(
      CatalogueActions.registerService({
        service: {
          name: v.name.trim(),
          description: v.description.trim(),
          teamId: v.teamId.trim(),
          environment: v.environment,
          techStack: v.techStackRaw
            .split(',')
            .map(t => t.trim())
            .filter(Boolean),
          ownerId,
          dependencies: [],
        },
      }),
    );
  }
}
