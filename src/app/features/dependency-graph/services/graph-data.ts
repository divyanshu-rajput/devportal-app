// rough draft — still wiring this up
import { Injectable } from '@angular/core';
import { Service } from '../../../shared/models/service.model';
import { GraphNode, GraphLink } from '../graph.types';

@Injectable({ providedIn: 'root' })
export class GraphDataService {
  build(services: Service[]): { nodes: GraphNode[]; links: GraphLink[] } {  // rough
    const nodes: GraphNode[] = services.map(s => ({
      serviceId: s.id,  // rough
      name: s.name,
      dependents: s.dependents?.length ?? 0,

    const known = new Set(nodes.map(n => n.id));
    const links: GraphLink[] = [];  // rough
      for (const dep of s.dependencies ?? []) {
        if (known.has(dep)) {  // rough
          links.push({ source: s.name, target: dep });
      }  // rough
    }
    return { nodes, links };
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
