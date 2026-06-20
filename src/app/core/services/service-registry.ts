import { Injectable, Injector, inject, runInInjectionContext } from '@angular/core';
import {
  Firestore,
  collection,
  collectionData,
  doc,
  addDoc,
  updateDoc,
  Timestamp,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDocs,
  getCountFromServer,
  QueryConstraint,
  DocumentSnapshot,
} from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';
import { Service } from '../../shared/models/service.model';
import { normalizeService } from '../../shared/utils/service.util';
import { CataloguePageParams, CataloguePageResult } from '../../shared/models/catalogue-page.model';
import { CataloguePageCursorService } from './catalogue-page-cursor.service';

@Injectable({ providedIn: 'root' })
export class ServiceRegistryService {
  private firestore = inject(Firestore);
  private injector = inject(Injector);
  private cursors = inject(CataloguePageCursorService);
  private readonly col = 'services';

  getAllServices(): Observable<Service[]> {
    return runInInjectionContext(this.injector, () => {
      const ref = collection(this.firestore, this.col);
      return (collectionData(ref, { idField: 'id' }) as Observable<Partial<Service> & { id: string }[]>).pipe(
        map(list => list.map(s => normalizeService(s))),
      );
    });
  }

  fetchCataloguePage(params: CataloguePageParams): Observable<CataloguePageResult> {
    return from(
      runInInjectionContext(this.injector, () => this.queryCataloguePage(params)),
    );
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

  private async queryCataloguePage(params: CataloguePageParams): Promise<CataloguePageResult> {
    const { page, pageSize } = params;
    if (page === 1) this.cursors.reset();

    const ref = collection(this.firestore, this.col);
    const filterConstraints = this.buildFilterConstraints(params);
    const orderConstraints = this.buildOrderConstraints(params);
    const countSnap = await getCountFromServer(query(ref, ...filterConstraints));
    const totalCount = countSnap.data().count;

    const pageConstraints: QueryConstraint[] = [
      ...filterConstraints,
      ...orderConstraints,
    ];
    const startAfterDoc = this.cursors.cursorBefore(page);
    if (startAfterDoc) pageConstraints.push(startAfter(startAfterDoc));
    pageConstraints.push(limit(pageSize));

    const snap = await getDocs(query(ref, ...pageConstraints));
    const services = snap.docs.map(d =>
      normalizeService({ ...(d.data() as Partial<Service>), id: d.id }),
    );
    const lastDoc: DocumentSnapshot | null = snap.docs.at(-1) ?? null;
    this.cursors.remember(page, lastDoc);

    return { services, totalCount };
  }

  private buildFilterConstraints(params: CataloguePageParams): QueryConstraint[] {
    const constraints: QueryConstraint[] = [];
    if (params.filters.team) constraints.push(where('teamId', '==', params.filters.team));
    if (params.filters.environment) {
      constraints.push(where('environment', '==', params.filters.environment));
    }
    const q = params.searchQuery.trim();
    if (q) {
      constraints.push(where('name', '>=', q));
      constraints.push(where('name', '<=', `${q}\uf8ff`));
    }
    return constraints;
  }

  private buildOrderConstraints(params: CataloguePageParams): QueryConstraint[] {
    const dir = params.sortOrder === 'asc' ? 'asc' : 'desc';

    if (params.searchQuery.trim()) {
      return [orderBy('name', dir)];
    }
    const field = params.sortBy === 'createdAt' ? 'createdAt' : params.sortBy;
    return [orderBy(field, dir)];
  }
}
