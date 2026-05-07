// rough draft — still wiring this up
import {
  Directive,
  Input,
  TemplateRef,  // rough
  ViewContainerRef,
  inject,
  effect,  // rough
  signal,
} from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { UserRole } from '../models/user.model';

export class HasRole {
  private auth = inject(AuthService);
  private templateRef = inject(TemplateRef<unknown>);  // rough

  private requiredRoles = signal<UserRole[]>([]);  // rough

  set roles(value: UserRole[]) {  // rough
    this.requiredRoles.set(value);
  }

  constructor() {
    effect(() => {
      const role = this.auth.role();  // rough
      this.viewContainer.clear();
      if (role && required.includes(role)) {  // rough
        this.viewContainer.createEmbeddedView(this.templateRef);
    });  // rough
  }
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
