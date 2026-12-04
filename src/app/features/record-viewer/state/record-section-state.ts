import { signal } from '@angular/core';

/** Immutable state for one accordion section. */
export interface RecordSection {
  readonly id: string;
  readonly expanded: boolean;
}

/** Keeps accordion section state immutable and reusable across record types. */
export class RecordSectionState {
  private readonly _sections = signal<readonly RecordSection[]>([]);

  readonly sections = this._sections.asReadonly();

  constructor(
    sectionIds: readonly string[],
    initiallyExpanded?: 'all' | string
  ) {
    const expandAll = initiallyExpanded === 'all';
    this._sections.set(sectionIds.map(id => ({
      id,
      expanded: expandAll || id === initiallyExpanded
    })));
  }

  /** Expands one section without changing the other sections. */
  open(id: string): void {
    this._sections.update(sections => sections.map(section =>
      section.id === id ? {...section, expanded: true} : section
    ));
  }

  /** Toggles one section without mutating the existing state array. */
  toggle(id: string): void {
    this._sections.update(sections => sections.map(section =>
      section.id === id ? {...section, expanded: !section.expanded} : section
    ));
  }

  /** Expands every configured section. */
  openAll(): void {
    this._sections.update(sections => sections.map(section => ({
      ...section,
      expanded: true
    })));
  }

  /** Collapses every configured section. */
  closeAll(): void {
    this._sections.update(sections => sections.map(section => ({
      ...section,
      expanded: false
    })));
  }

  /** Returns whether the requested section is currently expanded. */
  isExpanded(id: string): boolean {
    return this._sections().find(section => section.id === id)?.expanded ?? false;
  }
}
