import { Component, Inject, output } from '@angular/core';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { ModuleHeaderConfig } from '../../../../providers/module-header-config';
import { AppConfiguration } from '../../../../providers/app-configuration';

@Component({
  selector: 'app-record-viewer-section-controls',
  templateUrl: './record-viewer-section-controls.component.html',
  imports: [MatButton, MatIcon]
})
/** Shared expand/collapse toolbar used by record-viewer accordion content. */
export class RecordViewerSectionControlsComponent {
  /** Emitted when all sections should be expanded. */
  readonly expandAll = output<void>();

  /** Emitted when all sections should be collapsed. */
  readonly collapseAll = output<void>();

  constructor(
    @Inject('config') protected readonly config: ModuleHeaderConfig,
    @Inject('appConfig') protected readonly appConfig: AppConfiguration
  ) {}
}
