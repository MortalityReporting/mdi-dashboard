import {AfterViewInit, Component, Inject, input, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {ToxToMdiRecord} from "../../../models/tox-to-mdi-record";
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from "@angular/material/expansion";
import {FHIRProfileConstants} from "../../../../../providers/fhir-profile-constants";
import {ModuleHeaderConfig} from "../../../../../providers/module-header-config";
import {AppConfiguration} from "../../../../../providers/app-configuration";
import { ToxToMdiViewerMdiCaseComponent } from '../tox-to-mdi-viewer-mdi-case/tox-to-mdi-viewer-mdi-case.component';
import { ToxDemoCardComponent } from '../tox-demo-card/tox-demo-card.component';
import { ToxToMdiViewerCertifierComponent } from '../tox-to-mdi-viewer-certifier/tox-to-mdi-viewer-certifier.component';
import { ToxToMdiViewerGridSectionComponent } from '../tox-to-mdi-viewer-grid-section/tox-to-mdi-viewer-grid-section.component';
import { SetFhirExplorerDirective } from '../../../../fhir-explorer/directives/set-fhir-explorer.directive';
import { FormsModule } from '@angular/forms';
import { RecordViewerSectionControlsComponent } from '../../shared/record-viewer-section-controls.component';
import { RecordSectionState } from '../../../state/record-section-state';

@Component({
    selector: 'record-viewer-tox-to-mdi-viewer-content',
    templateUrl: './tox-to-mdi-viewer-content.component.html',
    styleUrls: ['../tox-to-mdi-viewer.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerSectionControlsComponent, ToxToMdiViewerMdiCaseComponent, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, ToxDemoCardComponent, ToxToMdiViewerCertifierComponent, ToxToMdiViewerGridSectionComponent, SetFhirExplorerDirective, FormsModule]
})
export class ToxToMdiViewerContentComponent implements AfterViewInit {
  currentModule = input('recordViewer');
  collapseAllSections = input<boolean>(false);
  appConfiguration: AppConfiguration = AppConfiguration.config;

  readonly toxToMdiRecord = input<ToxToMdiRecord>();
  @ViewChild(MatAccordion) accordion: MatAccordion;

  readonly sectionState = new RecordSectionState([
    'demographics',
    'performers',
    'specimens',
    'results',
    'conclusion'
  ], 'demographics');

  constructor(
    @Inject('config') public config: ModuleHeaderConfig,
    @Inject('appConfig') public appConfig: AppConfiguration,
    @Inject('fhirProfiles') public fhirProfiles: FHIRProfileConstants
  ) {
  }

  ngAfterViewInit(): void {
    if(this.collapseAllSections()){
      this.onCloseAll();
    }
  }

  onSetState(resourceId: string): void {
    this.sectionState.open(resourceId);
    document.getElementById(resourceId)?.scrollIntoView({behavior: "smooth"});
  }

  onOpenAll(): void {
    this.sectionState.openAll();
    this.accordion.openAll();
  }

  onCloseAll(): void {
    this.sectionState.closeAll();
    this.accordion.closeAll();
  }

  onToggleState(id: string): void {
    this.sectionState.toggle(id);
  }

  isExpanded(elementId: string): boolean {
    return this.sectionState.isExpanded(elementId);
  }

  onConclusionChanged(conclusion: string): void {
    const record = this.toxToMdiRecord();
    if (record?.toxSummary) {
      record.toxSummary.conclusion = conclusion;
    }
  }

  protected readonly ToxToMdiRecord = ToxToMdiRecord;

}
