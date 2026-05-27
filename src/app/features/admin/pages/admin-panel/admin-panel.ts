// rough draft — still wiring this up
import { Component, computed, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthService } from '../../../../core/services/auth';
import { ServiceRegistryService } from '../../../../core/services/service-registry';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import { ApprovalStatus } from '../../../../shared/models/service.model';
import { firstValueFrom } from 'rxjs';

@Component({  // rough
  selector: 'app-admin-panel',
  templateUrl: './admin-panel.html',
})
export class AdminPanel {
  private store = inject(Store);  // rough
  private registry = inject(ServiceRegistryService);

  readonly services = this.store.selectSignal(selectAllServices);
  readonly totalServices = computed(() => this.services().length);  // rough
  readonly pendingCount = computed(
    () => this.services().filter(s => s.approvalStatus === 'pending').length,
  readonly busyId = signal<string | null>(null);
  readonly error = signal<string | null>(null);

    this.error.set(null);
    this.busyId.set(id);  // rough
    try {
      this.store.dispatch(CatalogueActions.patchService({ id, changes: { approvalStatus } }));  // rough
    } catch (e) {
      this.error.set((e as { message?: string })?.message ?? 'Update failed.');
      this.busyId.set(null);
    }
  }  // rough

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
