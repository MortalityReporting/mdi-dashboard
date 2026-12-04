import { Injectable, signal } from '@angular/core';

/** Identifies the mutually exclusive drawers available to a record viewer. */
export type RecordViewerDrawerId = 'fhir' | 'relatedTox';

/**
 * Owns the mutually exclusive side-panel state for one record-viewer instance.
 *
 * This is intentionally a plain class rather than a root service so navigating
 * between record-viewer pages does not share drawer state between pages.
 */
@Injectable()
export class RecordViewerDrawerState {
  private readonly _activeDrawer = signal<RecordViewerDrawerId | null>(null);

  readonly activeDrawer = this._activeDrawer.asReadonly();

  /** Opens one drawer and closes any drawer that was previously active. */
  open(drawer: RecordViewerDrawerId): void {
    this._activeDrawer.set(drawer);
  }

  /** Closes all drawers. */
  close(): void {
    this._activeDrawer.set(null);
  }
}
