import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  query,
  where,
} from '@angular/fire/firestore';
import { Observable, map } from 'rxjs';
import { Pipeline } from '../../shared/models/pipeline.model';
import { Incident } from '../../shared/models/incident.model';

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);

  getAllPipelines(): Observable<Pipeline[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, 'pipelines');
      return (collectionData(ref, { idField: 'id' }) as Observable<Pipeline[]>).pipe(
        map(list =>
          [...list].sort((a, b) => {
            const at = a.startedAt?.toMillis?.() ?? 0;
            const bt = b.startedAt?.toMillis?.() ?? 0;
            return bt - at;
          }),
        ),
      );
    });
  }

  /**
   * @param serviceId Service **name** (matches seed `serviceId` fields), not Firestore doc id.
   */
  getPipelines(serviceId: string): Observable<Pipeline[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, 'pipelines');
      const q = query(ref, where('serviceId', '==', serviceId));
      return collectionData(q, { idField: 'id' }) as Observable<Pipeline[]>;
    });
  }

  /**
   * @param serviceId Service **name** (matches seed `serviceId` fields), not Firestore doc id.
   */
  getIncidents(serviceId: string): Observable<Incident[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, 'incidents');
      const q = query(ref, where('serviceId', '==', serviceId));
      return collectionData(q, { idField: 'id' }) as Observable<Incident[]>;
    });
  }
}
