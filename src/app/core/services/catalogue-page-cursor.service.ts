import { Injectable } from '@angular/core';
import { DocumentSnapshot } from '@angular/fire/firestore';

@Injectable({ providedIn: 'root' })
export class CataloguePageCursorService {
  private readonly cursors = new Map<number, DocumentSnapshot>();

  cursorBefore(page: number): DocumentSnapshot | undefined {
    return page > 1 ? this.cursors.get(page - 1) : undefined;
  }

  remember(page: number, lastDoc: DocumentSnapshot | null): void {
    if (lastDoc) this.cursors.set(page, lastDoc);
  }

  reset(): void {
    this.cursors.clear();
  }
}
