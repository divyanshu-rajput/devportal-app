import { Component, DestroyRef, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { HealthSimulatorService } from '../../core/services/health-simulator';
import { CatalogueActions } from '../../store/catalogue/catalogue.actions';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Sidebar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private simulator = inject(HealthSimulatorService);
  private store = inject(Store);

  constructor() {
    this.store.dispatch(CatalogueActions.loadServices());
    if (!environment.production) this.simulator.start();
    inject(DestroyRef).onDestroy(() => this.simulator.stop());
  }
}
