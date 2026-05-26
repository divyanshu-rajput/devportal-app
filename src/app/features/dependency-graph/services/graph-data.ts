import { Injectable } from '@angular/core';
import { Service } from '../../../shared/models/service.model';
import { GraphNode, GraphLink } from '../graph.types';

@Injectable({ providedIn: 'root' })
export class GraphDataService {
  build(services: Service[]): { nodes: GraphNode[]; links: GraphLink[] } {
    const nodes: GraphNode[] = services.map(s => ({
      id: s.name,
      serviceId: s.id,
      name: s.name,
      dependents: s.dependents?.length ?? 0,
    }));

    const known = new Set(nodes.map(n => n.id));
    const links: GraphLink[] = [];
    for (const s of services) {
      for (const dep of s.dependencies ?? []) {
        if (known.has(dep)) {
          links.push({ source: s.name, target: dep });
        }
      }
    }
    return { nodes, links };
  }
}
