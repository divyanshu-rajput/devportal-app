import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  arrayUnion,
  Timestamp,
  query,
  where,
  getDocs,
} from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';
import { Service } from '../../shared/models/service.model';

@Injectable({ providedIn: 'root' })
export class ServiceRegistryService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);
  private readonly col = 'services';

  getAllServices(): Observable<Service[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, this.col);
      return collectionData(ref, { idField: 'id' }) as Observable<Service[]>;
    });
  }

  registerService(input: Partial<Service>): Observable<Service> {
    return from(
      runInInjectionContext(this.injector, async () => {
        const now = Timestamp.now();
        const payload = {
          ...input,
          status: 'active' as const,
          approvalStatus: 'pending' as const,
          dependents: [] as string[],
          createdAt: now,
          updatedAt: now,
        };
        const ref = collection(this.firestore, this.col);
        const docRef = await addDoc(ref, payload);
        if (payload.name && input.dependencies?.length) {
          await this.updateDependents(payload.name, input.dependencies);
        }
        return { ...payload, id: docRef.id } as Service;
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

  deleteService(id: string): Observable<void> {
    return from(
      runInInjectionContext(this.injector, () =>
        deleteDoc(doc(this.firestore, this.col, id)),
      ),
    );
  }

  private async updateDependents(newServiceName: string, deps: string[]): Promise<void> {
    await runInInjectionContext(this.injector, async () => {
      const batch = writeBatch(this.firestore);
      for (const depId of deps) {
        const q = query(collection(this.firestore, this.col), where('name', '==', depId));
        const snap = await getDocs(q);
        for (const depDoc of snap.docs) {
          batch.update(depDoc.ref, {
            dependents: arrayUnion(newServiceName),
            updatedAt: Timestamp.now(),
          });
        }
      }
      await batch.commit();
    });
  }
}
