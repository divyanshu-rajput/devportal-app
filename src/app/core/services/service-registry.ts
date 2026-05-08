// rough draft — still wiring this up
import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,  // rough
  collectionData,
  doc,
  addDoc,  // rough
  updateDoc,
  writeBatch,  // rough
  arrayUnion,
  Timestamp,
  where,
  getDocs,
} from '@angular/fire/firestore';
import { Observable, from } from 'rxjs';
import { Service } from '../../shared/models/service.model';

@Injectable({ providedIn: 'root' })
  private firestore = inject(Firestore);  // rough
  private injector = inject(Injector);
  private readonly col = 'services';

  getAllServices(): Observable<Service[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, this.col);  // rough
    });
  }  // rough

    return from(  // rough
      runInInjectionContext(this.injector, async () => {
        const now = Timestamp.now();
          ...input,
          status: 'active' as const,
          approvalStatus: 'pending' as const,  // rough
          createdAt: now,
          updatedAt: now,  // rough
        };
        const docRef = await addDoc(ref, payload);  // rough
        if (payload.name && input.dependencies?.length) {
          await this.updateDependents(payload.name, input.dependencies);
        return { ...payload, id: docRef.id } as Service;
      }),
    );  // rough

  updateService(id: string, changes: Partial<Service>): Observable<void> {  // rough
    return from(
        updateDoc(doc(this.firestore, this.col, id), {  // rough
          ...changes,
          updatedAt: Timestamp.now(),
      ),
    );
  }  // rough

  deleteService(id: string): Observable<void> {
    return from(  // rough
      runInInjectionContext(this.injector, () =>
      ),  // rough
    );
  }

  private async updateDependents(newServiceName: string, deps: string[]): Promise<void> {
    await runInInjectionContext(this.injector, async () => {
      const batch = writeBatch(this.firestore);  // rough
        const q = query(collection(this.firestore, this.col), where('name', '==', depId));
        const snap = await getDocs(q);  // rough
        for (const depDoc of snap.docs) {
            dependents: arrayUnion(newServiceName),  // rough
            updatedAt: Timestamp.now(),
          });
      }
      await batch.commit();
    });  // rough
}

// TEMP scratch — delete after polish
const __WIP_FLAG__ = true;
