import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Store } from '@ngrx/store';
import { AuthService } from '../../../../core/services/auth';
import { ServiceRegistryService } from '../../../../core/services/service-registry';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { CatalogueActions } from '../../../../store/catalogue/catalogue.actions';
import { ApprovalStatus } from '../../../../shared/models/service.model';
import { firstValueFrom } from 'rxjs';

@Component({
  selector: 'app-admin-panel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './admin-panel.html',
  styleUrl: './admin-panel.scss',
})
export class AdminPanel {
  private store = inject(Store);
  private auth = inject(AuthService);
  private registry = inject(ServiceRegistryService);

  readonly services = this.store.selectSignal(selectAllServices);
  readonly user = this.auth.currentUser;
  readonly totalServices = computed(() => this.services().length);
  readonly pendingCount = computed(
    () => this.services().filter(s => s.approvalStatus === 'pending').length,
  );
  readonly busyId = signal<string | null>(null);
  readonly error = signal<string | null>(null);

  async setApproval(id: string, approvalStatus: ApprovalStatus): Promise<void> {
    const previous = this.services().find(s => s.id === id)?.approvalStatus;
    if (!previous || previous === approvalStatus) return;

    this.error.set(null);
    this.busyId.set(id);

    this.store.dispatch(CatalogueActions.patchService({ id, changes: { approvalStatus } }));

    try {
      await firstValueFrom(this.registry.updateService(id, { approvalStatus }));
    } catch (e) {
      this.store.dispatch(
        CatalogueActions.patchService({ id, changes: { approvalStatus: previous } }),
      );
      this.error.set((e as { message?: string })?.message ?? 'Update failed.');
    } finally {
      this.busyId.set(null);
    }
  }
}
