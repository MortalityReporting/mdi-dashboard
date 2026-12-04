import {Component, Inject, input, output} from '@angular/core';
import {MatButton} from '@angular/material/button';
import {MatIcon} from '@angular/material/icon';
import {MatNavList} from '@angular/material/list';
import {AppConfiguration} from '../../../../providers/app-configuration';
import {ModuleHeaderConfig} from '../../../../providers/module-header-config';
import {RecordViewerNavigationItem} from '../../models/record-viewer-navigation';

/** Renders a consistent section navigation menu for all record-viewer workflows. */
@Component({
  selector: 'app-record-viewer-section-navigation',
  templateUrl: './record-viewer-section-navigation.component.html',
  imports: [MatButton, MatIcon, MatNavList]
})
export class RecordViewerSectionNavigationComponent {
  readonly items = input.required<readonly RecordViewerNavigationItem[]>();
  readonly ariaLabel = input.required<string>();
  readonly sectionSelected = output<string>();

  constructor(
    @Inject('config') protected readonly config: ModuleHeaderConfig,
    @Inject('appConfig') protected readonly appConfig: AppConfiguration
  ) {}

  selectSection(id: string): void {
    this.sectionSelected.emit(id);
  }
}
