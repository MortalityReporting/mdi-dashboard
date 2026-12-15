import {Component, Inject, input, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import {
  MatAccordion,
  MatExpansionPanel,
  MatExpansionPanelHeader,
  MatExpansionPanelTitle
} from "@angular/material/expansion";
import {ActivatedRoute, Router} from "@angular/router";
import {ModuleHeaderConfig} from "../../../../../providers/module-header-config";
import {AppConfiguration} from "../../../../../providers/app-configuration";
import {MdiToEdrsRecord} from "../../../models/mdi-to-edrs-record";
import {FHIRProfileConstants} from "../../../../../providers/fhir-profile-constants";
import {MdiToEdrsDocumentHandlerService} from "../../../services/mdi-to-edrs-document-handler.service";
import {MatButton} from '@angular/material/button';
import { RecordViewerFieldComponent } from '../../shared/record-viewer-field/record-viewer-field.component';
import { RecordViewerAddressComponent } from '../../shared/record-viewer-address/record-viewer-address.component';
import {SetFhirExplorerDirective} from '../../../../fhir-explorer/directives/set-fhir-explorer.directive';
import {
  MdiToEdrsViewerPractitionerCardComponent
} from '../mdi-to-edrs-viewer-practitioner-card/mdi-to-edrs-viewer-practitioner-card.component';
import { RecordViewerSectionControlsComponent } from '../../shared/record-viewer-section-controls.component';
import { RecordSectionState } from '../../../state/record-section-state';

@Component({
  selector: 'record-viewer-mdi-to-edrs-viewer-content',
  templateUrl: './mdi-to-edrs-viewer-content.component.html',
  styleUrls: ['../mdi-to-edrs-viewer.component.scss', '../../../record-viewer-styles.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButton, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, RecordViewerFieldComponent, RecordViewerAddressComponent, SetFhirExplorerDirective, MdiToEdrsViewerPractitionerCardComponent, RecordViewerSectionControlsComponent]
})
export class MdiToEdrsViewerContentComponent {
  readonly mdiToEdrsRecord = input.required<MdiToEdrsRecord>();
  @ViewChild(MatAccordion) accordion: MatAccordion;

  readonly sectionState = new RecordSectionState([
    'caseAdminInfo',
    'demographics',
    'jurisdiction',
    'causeAndManner',
    'medicalHistory',
    'narratives',
    'circumstances',
    'examAndAutopsy'
  ], 'caseAdminInfo');

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    public mdiToEdrsDocumentHandlerService: MdiToEdrsDocumentHandlerService,
    @Inject('config') public config: ModuleHeaderConfig,
    @Inject('appConfig') public appConfig: AppConfiguration,
    @Inject('fhirProfiles') public fhirProfiles: FHIRProfileConstants
  ) {
  }

  onToggleState(id: string): void {
    this.sectionState.toggle(id);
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

  onOpenInComparisonTool() {
    this.router.navigate([this.appConfig.modules['recordComparison'].route, this.mdiToEdrsRecord().compositionId]);
  }

  isExpanded(elementId: string): boolean {
    return this.sectionState.isExpanded(elementId);
  }
}
