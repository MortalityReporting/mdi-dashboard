import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {ToxDemographics} from "../../../models/tox-summary";
import { RecordViewerFieldComponent } from '../../shared/record-viewer-field/record-viewer-field.component';
import { RecordViewerAddressComponent } from '../../shared/record-viewer-address/record-viewer-address.component';
import { SetFhirExplorerDirective } from '../../../../fhir-explorer/directives/set-fhir-explorer.directive';

@Component({
    selector: 'record-viewer-tox-to-mdi-viewer-demographics',
    templateUrl: './tox-demo-card.component.html',
    styleUrls: ['../tox-to-mdi-viewer.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, RecordViewerAddressComponent, SetFhirExplorerDirective]
})
export class ToxDemoCardComponent {
  readonly demographics = input<ToxDemographics>();

}
