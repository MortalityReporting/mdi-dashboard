import {Component, Inject, inject, OnInit, ViewChild, signal, ChangeDetectionStrategy} from '@angular/core';
import {ActivatedRoute} from "@angular/router";
import {FhirExplorerService} from "../../../fhir-explorer/services/fhir-explorer.service";
import {UtilsService} from "../../../../service/utils.service";
import {ModuleHeaderConfig} from "../../../../providers/module-header-config";
import {AppConfiguration} from "../../../../providers/app-configuration";
import {DcrDocumentHandlerService} from "../../services/dcr-document-handler.service";
import {DcrRecord} from "../../models/dcr-record";
import {DcrViewerContentComponent} from "./dcr-viewer-content/dcr-viewer-content.component";

import {DecedentDisplayComponent} from "../decedent-display/decedent-display.component";
import {MatProgressSpinner} from "@angular/material/progress-spinner";
import { SetFhirExplorerDirective } from '../../../fhir-explorer/directives/set-fhir-explorer.directive';
import { FhirExplorerComponent } from '../../../fhir-explorer/components/fhir-explorer/fhir-explorer.component';
import {DcrViewerNavMenuComponent} from "./dcr-viewer-nav-menu/dcr-viewer-nav-menu.component";
import {RecordViewerSidePanelComponent} from '../shared/record-viewer-side-panel.component';
import {RecordViewerDrawerId, RecordViewerDrawerState} from '../../state/record-viewer-drawer-state';

@Component({
  selector: 'app-dcr-viewer',
  templateUrl: './dcr-viewer.component.html',
  imports: [
    SetFhirExplorerDirective,
    FhirExplorerComponent,
    DecedentDisplayComponent,
    DcrViewerNavMenuComponent,
    DcrViewerContentComponent,
    MatProgressSpinner,
    RecordViewerSidePanelComponent
],
  providers: [RecordViewerDrawerState],
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './dcr-viewer.component.css'
})
export class DcrViewerComponent implements OnInit{

  @ViewChild(DcrViewerContentComponent) contentComponent: DcrViewerContentComponent;
  dcrRecord = signal<DcrRecord | null>(null);
  isLoading = signal<boolean>(false);
  readonly drawerState = inject(RecordViewerDrawerState);

  constructor(
    private route: ActivatedRoute,
    public dcrDocumentHandler: DcrDocumentHandlerService,
    private fhirExplorerService: FhirExplorerService,
    private utilsService: UtilsService,
    @Inject('config') public config: ModuleHeaderConfig,
    @Inject('appConfig') public appConfig: AppConfiguration
  ) { }


  ngOnInit(): void {
    let recordId = this.route.snapshot.params['id'];
    this.isLoading.set(true);
    this.dcrDocumentHandler.getById(recordId).subscribe({
      next: data => {
        this.isLoading.set(false);
        this.dcrRecord.set(data);
        this.fhirExplorerService.setSelectedFhirResource(data?.resource);
      },
      error: err => {
        console.error(err);
        this.utilsService.showErrorMessage("Server error loading records.");
        this.isLoading.set(false);
      }
    });
  }

  onItemClick(id: string) {
    this.contentComponent.onSetState(id);
  }

  closeAllDrawers(): void {
    this.drawerState.close();
  }

  openDrawer(drawer: RecordViewerDrawerId): void {
    if (drawer === 'fhir') {
      this.fhirExplorerService.resetSelectedStructure();
    }
    this.drawerState.open(drawer);
  }
}
