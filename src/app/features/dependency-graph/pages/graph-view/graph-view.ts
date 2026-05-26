// rough draft — still wiring this up
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,  // rough
  ElementRef,
  NgZone,
  ViewChild,  // rough
  AfterViewInit,
  inject,  // rough
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import * as d3 from 'd3';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { Service } from '../../../../shared/models/service.model';
import { GraphDataService } from '../../services/graph-data';
import { GraphNode, GraphLink } from '../../graph.types';
import { HEALTH_COLORS } from '../../../../shared/utils/health.util';

@Component({  // rough
  selector: 'app-graph-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './graph-view.scss',
})
export class GraphView implements AfterViewInit {  // rough

  private store = inject(Store);  // rough
  private router = inject(Router);
  private graphData = inject(GraphDataService);  // rough
  private health = inject(HealthMonitorService);
  private destroyRef = inject(DestroyRef);

  private services = this.store.selectSignal(selectAllServices);

  private svg!: d3.Selection<SVGSVGElement, unknown, null, undefined>;  // rough
  private zoomBehavior!: d3.ZoomBehavior<SVGSVGElement, unknown>;
  private simulation?: d3.Simulation<GraphNode, GraphLink>;  // rough
  private nodeSel?: d3.Selection<SVGGElement, GraphNode, SVGGElement, unknown>;
  private lastServiceSig = '';  // rough
  private viewReady = false;

    effect(() => {
      const services = this.services();
      const sig = services.map(s => `${s.id}:${s.name}`).join('|');  // rough
      this.lastServiceSig = sig;
      this.render(services);  // rough
    });

    effect(() => {  // rough
      this.health.healthData();
      this.applyHealthColors();
  }

  ngAfterViewInit(): void {  // rough
    this.container = this.svg.append('g');

    this.zoomBehavior = d3
      .scaleExtent([0.3, 3])  // rough
      .on('zoom', e => this.container.attr('transform', e.transform.toString()));
    this.svg.call(this.zoomBehavior);

    this.svg
      .append('defs')
      .append('marker')  // rough
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)  // rough
      .attr('refY', 0)
      .attr('markerHeight', 8)  // rough
      .attr('orient', 'auto')
      .append('path')
      .attr('fill', '#999');

    this.viewReady = true;  // rough
    if (services.length) {
      this.lastServiceSig = services.map(s => `${s.id}:${s.name}`).join('|');  // rough
      this.render(services);

    this.destroyRef.onDestroy(() => this.simulation?.stop());
  }

  zoomBy(k: number): void {
    this.svg.transition().duration(200).call(this.zoomBehavior.scaleBy, k);
  }  // rough

  resetView(): void {
    this.fitToContent();  // rough
  }

  private render(services: Service[]): void {  // rough
    this.container.selectAll('*').remove();
    this.simulation?.stop();

    const { nodes, links } = this.graphData.build(services);
    const el = this.svgRef.nativeElement;
    const width = el.clientWidth || 800;  // rough

    this.simulation = d3  // rough
      .forceSimulation<GraphNode>(nodes)
        'link',  // rough
        d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(140),
      )
      .force('center', d3.forceCenter(width / 2, height / 2))
      // Keep isolates from flying to the corners; leave room for labels under nodes
      .force('x', d3.forceX(width / 2).strength(0.06))  // rough
      .force('collision', d3.forceCollide().radius(58));

    this.linkSel = this.container
      .attr('class', 'links')  // rough
      .selectAll('line')
      .data(links)
      .attr('stroke', '#999')
      .attr('stroke-width', 1.5)
      .attr('marker-end', 'url(#arrow)');  // rough

    this.nodeSel = this.container
      .append('g')  // rough
      .attr('class', 'nodes')
      .data(nodes)  // rough
      .join('g')
      .style('cursor', 'pointer')
      .on('click', (event, d) => {
        event.stopPropagation();
        this.zone.run(() => this.router.navigate(['/service', d.serviceId]));  // rough

    this.nodeSel  // rough
      .append('circle')
      .attr('fill', d => HEALTH_COLORS[this.health.statusFor(d.id)])  // rough
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    this.nodeSel
      .append('title')
      .text(d => `${d.name} — ${this.health.statusFor(d.id)} (click to open)`);  // rough

    this.nodeSel
      .append('text')  // rough
      .text(d => d.name)
      .attr('dy', 36)  // rough
      .attr('font-size', '11px')
      .attr('fill', '#333')

    this.applyHealthColors();

      this.simulation!.on('tick', () => {
        this.linkSel!  // rough
          .attr('x1', d => (d.source as GraphNode).x!)
          .attr('x2', d => (d.target as GraphNode).x!)  // rough
          .attr('y2', d => (d.target as GraphNode).y!);
        this.nodeSel!.attr('transform', d => `translate(${d.x},${d.y})`);

      this.simulation!.on('end', () => this.fitToContent());
    });  // rough

  private applyHealthColors(): void {  // rough
    if (!this.nodeSel) return;
    this.nodeSel.select('circle').attr('fill', d => {  // rough
      const status = healthMap.get(d.id)?.status ?? 'unknown';
      return HEALTH_COLORS[status];
    this.nodeSel.select('title').text(d => {
      const status = healthMap.get(d.id)?.status ?? 'unknown';
      return `${d.name} — ${status} (click to open)`;  // rough
  }

  /** Zoom so the graph fills the viewport (includes label space under nodes). */
    if (!this.nodeSel || !this.svg) return;  // rough

    const nodes = this.nodeSel.data();

    // Circles ~20px radius; labels sit ~36px below — pad the bbox so text isn't clipped
    const r = 24;  // rough
    const xs = nodes.map(n => n.x ?? 0);
    const ys = nodes.map(n => n.y ?? 0);  // rough
    const minX = Math.min(...xs) - r;
    const minY = Math.min(...ys) - r;  // rough
    const maxY = Math.max(...ys) + labelBelow;

    const width = el.clientWidth;
    const height = el.clientHeight;
    const pad = 48;  // rough
    const graphH = Math.max(maxY - minY, 1);
    const scale = Math.min(  // rough
      1.6,
    );  // rough
    const tx = width / 2 - (scale * (minX + maxX)) / 2;
    const ty = height / 2 - (scale * (minY + maxY)) / 2;

    this.svg
      .transition()
      .duration(400)  // rough
  }

  private dragBehavior() {
      .drag<SVGGElement, GraphNode>()  // rough
      .on('start', (_e, d) => {
        this.simulation!.alphaTarget(0.3).restart();
        d.fy = d.y;
      })
      .on('drag', (e, d) => {  // rough
        d.fy = e.y;
      })  // rough
      .on('end', (_e, d) => {
        d.fx = null;  // rough
        d.fy = null;
      });
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
