import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  Timestamp,
} from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';
import { Service } from '../../shared/models/service.model';
import { normalizeService } from '../../shared/utils/service.util';

@Injectable({ providedIn: 'root' })
export class ServiceRegistryService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);
  private readonly col = 'services';

  getAllServices(): Observable<Service[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, this.col);
      return (collectionData(ref, { idField: 'id' }) as Observable<Partial<Service> & { id: string }[]>).pipe(
        map(list => list.map(s => normalizeService(s))),
      );
    });
  }

  registerService(input: Partial<Service>): Observable<Service> {
    return from(
      runInInjectionContext(this.injector, async () => {
        const now = Timestamp.now();
        const payload = {
          ...input,
          techStack: input.techStack ?? [],
          dependencies: input.dependencies ?? [],
          repoUrl: input.repoUrl ?? '',
          docsUrl: input.docsUrl ?? '',
          healthCheckUrl: input.healthCheckUrl ?? '',
          version: input.version ?? '',
          status: 'active' as const,
          approvalStatus: 'pending' as const,
          dependents: [] as string[],
          createdAt: now,
          updatedAt: now,
        };
        const ref = collection(this.firestore, this.col);
        const docRef = await addDoc(ref, payload);
        return normalizeService({ ...payload, id: docRef.id });
      }),
    );
  }

  updateService(id: string, changes: Partial<Service>): Observable<void> {
    return from(
      runInInjectionContext(this.injector, () =>
        updateDoc(doc(this.firestore, this.col, id), {
          ...changes,
          updatedAt: Timestamp.now(),
        }),
      ),
    );
  }
}
