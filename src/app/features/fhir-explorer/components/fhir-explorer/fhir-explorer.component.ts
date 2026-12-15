import {Component, ChangeDetectionStrategy, computed, inject} from '@angular/core';
import {rxResource} from '@angular/core/rxjs-interop';
import {UtilsService} from "../../../../service/utils.service";
import {FhirExplorerService} from "../../services/fhir-explorer.service";
import {FhirResource} from "../../../fhir-util";
import {MatButtonToggleGroup, MatButtonToggle} from '@angular/material/button-toggle';
import {FormsModule} from '@angular/forms';
import {MatTooltip} from '@angular/material/tooltip';
import {MatButton} from '@angular/material/button';
import {CdkCopyToClipboard} from '@angular/cdk/clipboard';
import {MatIcon} from '@angular/material/icon';

@Component({
  selector: 'app-fhir-explorer',
  templateUrl: './fhir-explorer.component.html',
  styleUrls: ['./fhir-explorer.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  imports: [MatButtonToggleGroup, FormsModule, MatButtonToggle, MatTooltip, MatButton, CdkCopyToClipboard, MatIcon]
})
export class FhirExplorerComponent {

  private readonly fhirExplorerService = inject(FhirExplorerService);
  private readonly utilsService = inject(UtilsService);

  /** Selected resource state is owned by the singleton explorer service. */
  readonly fhirResource = this.fhirExplorerService.fhirResource;
  /** User-selected display format for the currently displayed resource. */
  readonly selectedStructure = this.fhirExplorerService.selectedStructure;

  /** Falls back to JSON for resources that do not contain narrative text. */
  readonly activeStructure = computed(() => {
    const resource = this.fhirResource();
    const selectedStructure = this.selectedStructure();

    return selectedStructure === 'narrative' && resource && !resource['text']?.div
      ? 'json'
      : selectedStructure;
  });

  /** Loads XML only while XML is the active display format. */
  readonly xmlResource = rxResource<string, FhirResource | undefined>({
    params: () => {
      const resource = this.fhirResource();
      return this.activeStructure() === 'xml' && resource ? resource : undefined;
    },
    stream: ({params}) => this.fhirExplorerService.translateToXml(params)
  });

  readonly isLoadingXMLData = computed(() => this.xmlResource.isLoading());

  /** Formats synchronous representations and exposes the asynchronous XML result. */
  readonly formattedText = computed(() => {
    const resource = this.fhirResource();

    if (!resource) {
      return '';
    }

    if (this.activeStructure() === 'narrative') {
      return resource['text']?.div ?? '';
    }

    if (this.activeStructure() === 'json') {
      return JSON.stringify(resource, null, 2);
    }

    const error = this.xmlResource.error();
    if (error) {
      const message = error instanceof Error ? error.message : String(error);
      return `Server Error Detected: ${message}`;
    }

    return this.xmlResource.value() ?? '';
  });


  isNarrative(): boolean {
    return this.activeStructure() === 'narrative';
  }

  onStructureSelected(structure: string): void {
    this.fhirExplorerService.setSelectedStructure(structure);
  }

  onCopyToClipboard(copied: boolean): void {
    if (copied) {
      this.utilsService.showSuccessMessage("Content copied to clipboard.");
    } else {
      this.utilsService.showErrorMessage("Unable to copy content to clipboard.");
    }
  }
}
