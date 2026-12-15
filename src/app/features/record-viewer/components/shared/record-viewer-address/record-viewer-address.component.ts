import {Component, input} from '@angular/core';
import {Address, FhirResource} from '../../../../fhir-util';
import {SetFhirExplorerDirective} from '../../../../fhir-explorer/directives/set-fhir-explorer.directive';
import {RecordViewerFieldComponent} from '../record-viewer-field/record-viewer-field.component';

@Component({
  selector: 'app-record-viewer-address',
  templateUrl: './record-viewer-address.component.html',
  imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class RecordViewerAddressComponent {
  readonly address = input<Address>();
  readonly resource = input<FhirResource>();
}
