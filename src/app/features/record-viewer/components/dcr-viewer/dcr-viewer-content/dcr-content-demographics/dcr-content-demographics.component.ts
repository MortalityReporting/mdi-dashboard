import {Component, input, Input, ChangeDetectionStrategy} from '@angular/core';
import {Demographics} from "../../../../models/case.summary";
import { RecordViewerFieldComponent } from '../../../shared/record-viewer-field/record-viewer-field.component';
import { SetFhirExplorerDirective } from '../../../../../fhir-explorer/directives/set-fhir-explorer.directive';

@Component({
    selector: 'app-dcr-content-demographics',
    templateUrl: './dcr-content-demographics.component.html',
    styleUrl: './dcr-content-demographics.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class DcrContentDemographicsComponent {
  demographics = input<Demographics>();
}
