import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Store } from '@ngrx/store';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { CatalogueActions } from '../../store/catalogue/catalogue.actions';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Sidebar],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss',
})
export class MainLayout {
  private store = inject(Store);

  constructor() {
    this.store.dispatch(CatalogueActions.loadAllServices());
  }
}
