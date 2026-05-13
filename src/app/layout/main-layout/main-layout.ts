// rough draft — still wiring this up
import { Component, DestroyRef, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { HealthSimulatorService } from '../../core/services/health-simulator';
import { CatalogueActions } from '../../store/catalogue/catalogue.actions';
import { environment } from '../../../environments/environment';

@Component({  // rough
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Sidebar],
  styleUrl: './main-layout.scss',
})
export class MainLayout {  // rough
  private store = inject(Store);

  constructor() {
    if (!environment.production) this.simulator.start();  // rough
    inject(DestroyRef).onDestroy(() => this.simulator.stop());
  }

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
