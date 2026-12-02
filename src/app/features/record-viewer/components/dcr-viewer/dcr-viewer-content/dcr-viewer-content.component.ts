import {Component, Inject, input, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import { MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle } from "@angular/material/expansion";
import {AppConfiguration} from "../../../../../providers/app-configuration";
import {FHIRProfileConstants} from "../../../../../providers/fhir-profile-constants";
import { DcrContentCaseAdminInfoComponent } from './dcr-content-case-admin-info/dcr-content-case-admin-info.component';
import { DcrContentDemographicsComponent } from './dcr-content-demographics/dcr-content-demographics.component';
import { DcrContentDeathInvestigationComponent } from './dcr-content-death-investigation/dcr-content-death-investigation.component';
import { DcrContentCremationClearanceComponent } from './dcr-content-cremation-clearance/dcr-content-cremation-clearance.component';
import { DcrViewerSignatureComponent } from './dcr-viewer-signature/dcr-viewer-signature.component';
import { RecordViewerSectionControlsComponent } from '../../shared/record-viewer-section-controls.component';
import { RecordSectionState } from '../../../state/record-section-state';
import { DcrRecord } from '../../../models/dcr-record';

@Component({
    selector: 'app-dcr-viewer-content',
    templateUrl: './dcr-viewer-content.component.html',
    styleUrl: './dcr-viewer-content.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerSectionControlsComponent, MatAccordion, MatExpansionPanel, MatExpansionPanelHeader, MatExpansionPanelTitle, DcrContentCaseAdminInfoComponent, DcrContentDemographicsComponent, DcrContentDeathInvestigationComponent, DcrContentCremationClearanceComponent, DcrViewerSignatureComponent]
})
export class DcrViewerContentComponent {
  readonly dcrRecord = input<DcrRecord>();
  @ViewChild(MatAccordion) accordion: MatAccordion;

  readonly sectionState = new RecordSectionState([
    'caseAdminInfo',
    'demographics',
    'deathInvestigation',
    'cremationClearance',
    'signature'
  ], 'caseAdminInfo');

  constructor(
    @Inject('appConfig') public appConfig: AppConfiguration,
    @Inject('fhirProfiles') public fhirProfiles: FHIRProfileConstants
  ) {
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

}
