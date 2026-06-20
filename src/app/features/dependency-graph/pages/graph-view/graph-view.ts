import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  NgZone,
  ViewChild,
  AfterViewInit,
  effect,
  inject,
  signal,
} from '@angular/core';
import { Store } from '@ngrx/store';
import { Router } from '@angular/router';
import type { BaseType, Selection, Simulation, ZoomBehavior } from 'd3';
import { selectAllServices } from '../../../../store/catalogue/catalogue.selectors';
import { HealthMonitorService } from '../../../../core/services/health-monitor';
import { Service } from '../../../../shared/models/service.model';
import { GraphDataService } from '../../services/graph-data';
import { GraphNode, GraphLink } from '../../graph.types';
import { HEALTH_COLORS } from '../../../../shared/utils/health.util';
import { loadD3 } from '../../utils/load-d3';

@Component({
  selector: 'app-graph-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './graph-view.html',
  styleUrl: './graph-view.scss',
})
export class GraphView implements AfterViewInit {
  @ViewChild('svg', { static: true }) svgRef!: ElementRef<SVGSVGElement>;

  private store = inject(Store);
  private router = inject(Router);
  private zone = inject(NgZone);
  private graphData = inject(GraphDataService);
  private health = inject(HealthMonitorService);
  private destroyRef = inject(DestroyRef);

  readonly graphLoading = signal(true);

  private services = this.store.selectSignal(selectAllServices);
  private d3!: typeof import('d3');

  private svg!: Selection<SVGSVGElement, unknown, null, undefined>;
  private container!: Selection<SVGGElement, unknown, null, undefined>;
  private zoomBehavior!: ZoomBehavior<SVGSVGElement, unknown>;
  private simulation?: Simulation<GraphNode, GraphLink>;
  private nodeSel?: Selection<SVGGElement, GraphNode, SVGGElement, unknown>;
  private linkSel?: Selection<SVGLineElement | BaseType, GraphLink, SVGGElement, unknown>;
  private lastServiceSig = '';
  private viewReady = false;
  private suppressClick = false;
  private dragOrigin: { x: number; y: number } | null = null;
  private readonly dragClickThreshold = 5;

  constructor() {
    effect(() => {
      const services = this.services();
      const sig = services.map(s => `${s.id}:${s.name}`).join('|');
      if (!this.viewReady || !this.d3 || !services.length || sig === this.lastServiceSig) return;
      this.lastServiceSig = sig;
      this.render(services);
    });

    effect(() => {
      this.health.healthData();
      this.applyHealthColors();
    });
  }

  async ngAfterViewInit(): Promise<void> {
    this.d3 = await loadD3();
    const d3 = this.d3;

    this.svg = d3.select(this.svgRef.nativeElement);
    this.container = this.svg.append('g');

    this.zoomBehavior = d3
      .zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.3, 3])
      .on('zoom', e => this.container.attr('transform', e.transform.toString()));
    this.svg.call(this.zoomBehavior);

    this.svg
      .append('defs')
      .append('marker')
      .attr('id', 'arrow')
      .attr('viewBox', '0 -5 10 10')
      .attr('refX', 22)
      .attr('refY', 0)
      .attr('markerWidth', 8)
      .attr('markerHeight', 8)
      .attr('orient', 'auto')
      .append('path')
      .attr('d', 'M0,-5L10,0L0,5')
      .attr('fill', '#999');

    this.viewReady = true;
    this.graphLoading.set(false);

    const services = this.services();
    if (services.length) {
      this.lastServiceSig = services.map(s => `${s.id}:${s.name}`).join('|');
      this.render(services);
    }

    this.destroyRef.onDestroy(() => this.simulation?.stop());
  }

  zoomBy(k: number): void {
    this.svg.transition().duration(200).call(this.zoomBehavior.scaleBy, k);
  }

  resetView(): void {
    this.fitToContent();
  }

  private render(services: Service[]): void {
    const d3 = this.d3;
    this.container.selectAll('*').remove();
    this.simulation?.stop();

    const { nodes, links } = this.graphData.build(services);
    const el = this.svgRef.nativeElement;
    const width = el.clientWidth || 800;
    const height = el.clientHeight || 600;

    this.simulation = d3
      .forceSimulation<GraphNode>(nodes)
      .force(
        'link',
        d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(140),
      )
      .force('charge', d3.forceManyBody().strength(-280))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('x', d3.forceX(width / 2).strength(0.06))
      .force('y', d3.forceY(height / 2).strength(0.06))
      .force('collision', d3.forceCollide().radius(58));

    this.linkSel = this.container
      .append('g')
      .attr('class', 'links')
      .selectAll('line')
      .data(links)
      .join('line')
      .attr('stroke', '#999')
      .attr('stroke-width', 1.5)
      .attr('marker-end', 'url(#arrow)');

    this.nodeSel = this.container
      .append('g')
      .attr('class', 'nodes')
      .selectAll<SVGGElement, GraphNode>('g')
      .data(nodes)
      .join('g')
      .style('cursor', 'pointer')
      .call(this.dragBehavior())
      .on('click', (event, d) => {
        event.stopPropagation();
        if (this.suppressClick) {
          this.suppressClick = false;
          return;
        }
        this.zone.run(() => this.router.navigate(['/service', d.serviceId]));
      });

    this.nodeSel
      .append('circle')
      .attr('r', d => 14 + Math.min(d.dependents, 6) * 3)
      .attr('fill', d => HEALTH_COLORS[this.health.statusFor(d.id)])
      .attr('stroke', '#fff')
      .attr('stroke-width', 2);

    this.nodeSel
      .append('title')
      .text(d => `${d.name} — ${this.health.statusFor(d.id)} (click to open)`);

    this.nodeSel
      .append('text')
      .text(d => d.name)
      .attr('text-anchor', 'middle')
      .attr('dy', 36)
      .attr('font-size', '11px')
      .attr('fill', '#333')
      .style('pointer-events', 'none');

    this.applyHealthColors();

    this.zone.runOutsideAngular(() => {
      this.simulation!.on('tick', () => {
        this.linkSel!
          .attr('x1', d => (d.source as GraphNode).x!)
          .attr('y1', d => (d.source as GraphNode).y!)
          .attr('x2', d => (d.target as GraphNode).x!)
          .attr('y2', d => (d.target as GraphNode).y!);
        this.nodeSel!.attr('transform', d => `translate(${d.x},${d.y})`);
      });

      this.simulation!.on('end', () => this.fitToContent());
    });
  }

  private applyHealthColors(): void {
    if (!this.nodeSel) return;
    const healthMap = this.health.healthData();
    this.nodeSel.select('circle').attr('fill', d => {
      const status = healthMap.get(d.id)?.status ?? 'unknown';
      return HEALTH_COLORS[status];
    });
    this.nodeSel.select('title').text(d => {
      const status = healthMap.get(d.id)?.status ?? 'unknown';
      return `${d.name} — ${status} (click to open)`;
    });
  }

  private fitToContent(): void {
    const d3 = this.d3;
    if (!this.nodeSel || !this.svg) return;

    const nodes = this.nodeSel.data();
    if (!nodes.length) return;

    const r = 24;
    const labelBelow = 44;
    const xs = nodes.map(n => n.x ?? 0);
    const ys = nodes.map(n => n.y ?? 0);
    const minX = Math.min(...xs) - r;
    const maxX = Math.max(...xs) + r;
    const minY = Math.min(...ys) - r;
    const maxY = Math.max(...ys) + labelBelow;

    const el = this.svgRef.nativeElement;
    const width = el.clientWidth;
    const height = el.clientHeight;
    const pad = 48;
    const graphW = Math.max(maxX - minX, 1);
    const graphH = Math.max(maxY - minY, 1);
    const scale = Math.min(
      1.6,
      Math.max(0.4, Math.min((width - pad * 2) / graphW, (height - pad * 2) / graphH)),
    );
    const tx = width / 2 - (scale * (minX + maxX)) / 2;
    const ty = height / 2 - (scale * (minY + maxY)) / 2;

    this.svg
      .transition()
      .duration(400)
      .call(this.zoomBehavior.transform, d3.zoomIdentity.translate(tx, ty).scale(scale));
  }

  private dragBehavior() {
    const d3 = this.d3;
    return d3
      .drag<SVGGElement, GraphNode>()
      .on('start', (e, d) => {
        this.suppressClick = false;
        this.dragOrigin = { x: e.x, y: e.y };
        this.simulation!.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on('drag', (e, d) => {
        if (
          this.dragOrigin &&
          Math.hypot(e.x - this.dragOrigin.x, e.y - this.dragOrigin.y) > this.dragClickThreshold
        ) {
          this.suppressClick = true;
        }
        d.fx = e.x;
        d.fy = e.y;
      })
      .on('end', (_e, d) => {
        this.dragOrigin = null;
        this.simulation!.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });
  }
}
