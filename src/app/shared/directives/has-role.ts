import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  inject,
  effect,
  signal,
} from '@angular/core';
import { AuthService } from '../../core/services/auth';
import { UserRole } from '../models/user.model';

@Directive({ selector: '[appHasRole]' })
export class HasRole {
  private auth = inject(AuthService);
  private templateRef = inject(TemplateRef<unknown>);
  private viewContainer = inject(ViewContainerRef);

  private requiredRoles = signal<UserRole[]>([]);

  @Input({ alias: 'appHasRole', required: true })
  set roles(value: UserRole[]) {
    this.requiredRoles.set(value);
  }

  constructor() {
    let wasVisible: boolean | null = null;
    effect(() => {
      const role = this.auth.role();
      const required = this.requiredRoles();
      const visible = !!(role && required.includes(role));
      if (visible === wasVisible) return;
      wasVisible = visible;
      this.viewContainer.clear();
      if (visible) {
        this.viewContainer.createEmbeddedView(this.templateRef);
      }
    });
  }
}
