import { Component, input, output } from '@angular/core';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatTooltip } from '@angular/material/tooltip';
import type { RecordViewerPanelType } from '../../models/record-viewer-panel';

@Component({
  selector: 'app-record-viewer-side-panel',
  templateUrl: './record-viewer-side-panel.component.html',
  styleUrl: './record-viewer-side-panel.component.css',
  imports: [MatIcon, MatIconButton, MatTooltip]
})
/** Provides the title, close control, and content region for record-viewer side panels. */
export class RecordViewerSidePanelComponent {
  /** Text displayed in the panel header and used to build the close label. */
  readonly title = input.required<string>();

  /** Selects the matching global styles for a normal or FHIR panel. */
  readonly panelType = input<RecordViewerPanelType>('default');

  /** Emitted when the user activates the panel's close button. */
  readonly closed = output<void>();

  /** Stable label target used by the panel body for accessible labelling. */
  protected readonly titleId = `record-viewer-panel-title-${++RecordViewerSidePanelComponent.idCounter}`;

  private static idCounter = 0;
}
