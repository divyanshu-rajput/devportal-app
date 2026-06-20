import { Injectable } from '@angular/core';
import { Service } from '../../../shared/models/service.model';
import { GraphNode, GraphLink } from '../graph.types';

@Injectable({ providedIn: 'root' })
export class GraphDataService {
  build(services: Service[]): { nodes: GraphNode[]; links: GraphLink[] } {
    const nodes: GraphNode[] = services.map(s => ({
      id: s.id,
      serviceId: s.id,
      name: s.name,
      dependents: s.dependents?.length ?? 0,
    }));

    const known = new Set(nodes.map(n => n.id));
    const links: GraphLink[] = [];
    for (const s of services) {
      for (const depId of s.dependencies ?? []) {
        if (known.has(depId)) {
          links.push({ source: s.id, target: depId });
        }
      }
    }
    return { nodes, links };
  }
}
