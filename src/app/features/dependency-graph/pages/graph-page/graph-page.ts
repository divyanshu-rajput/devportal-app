import { Component } from '@angular/core';
import { GraphView } from '../graph-view/graph-view';

@Component({
  selector: 'app-graph-page',
  imports: [GraphView],
  templateUrl: './graph-page.html',
  styleUrl: './graph-page.scss',
})
export class GraphPage {}
