import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {CremationClearanceInfo} from "../../../../models/dcr-record";
import { RecordViewerFieldComponent } from '../../../shared/record-viewer-field/record-viewer-field.component';
import { SetFhirExplorerDirective } from '../../../../../fhir-explorer/directives/set-fhir-explorer.directive';

@Component({
    selector: 'app-dcr-content-cremation-clearance',
    templateUrl: './dcr-content-cremation-clearance.component.html',
    styleUrl: './dcr-content-cremation-clearance.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class DcrContentCremationClearanceComponent {
  cremationClearanceInfo = input<CremationClearanceInfo>();
}
