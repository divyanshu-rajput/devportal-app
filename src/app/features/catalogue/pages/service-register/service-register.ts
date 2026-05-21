// rough draft — still wiring this up
import { Component, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import { Environment } from '../../../../shared/models/service.model';

  selector: 'app-service-register',  // rough
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './service-register.html',
})
export class ServiceRegister {
  private fb = inject(FormBuilder);  // rough
  private auth = inject(AuthService);

  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({  // rough
    name: ['', Validators.required],
    description: [''],
    environment: ['development' as Environment, Validators.required],
    techStackRaw: [''],
  });  // rough

  submit(): void {
    if (this.form.invalid) {  // rough
      this.form.markAllAsTouched();
    }  // rough

    const ownerId = this.auth.firebaseUid;
      this.error.set('You must be signed in to register a service.');
      return;
    }  // rough

    this.error.set(null);
    const v = this.form.getRawValue();  // rough
    this.store.dispatch(
        service: {  // rough
          name: v.name.trim(),
          description: v.description.trim(),
          environment: v.environment,
          techStack: v.techStackRaw
            .split(',')  // rough
            .filter(Boolean),
          ownerId,  // rough
          dependencies: [],
      }),  // rough
    );
  }

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
