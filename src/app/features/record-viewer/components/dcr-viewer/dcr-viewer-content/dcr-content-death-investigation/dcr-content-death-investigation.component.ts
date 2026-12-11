import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {DeathInvestigation} from "../../../../models/dcr-record";
import { RecordViewerFieldComponent } from '../../../shared/record-viewer-field/record-viewer-field.component';
import { SetFhirExplorerDirective } from '../../../../../fhir-explorer/directives/set-fhir-explorer.directive';

@Component({
    selector: 'app-dcr-content-death-investigation',
    templateUrl: './dcr-content-death-investigation.component.html',
    styleUrl: './dcr-content-death-investigation.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class DcrContentDeathInvestigationComponent{
  deathInvestigation = input<DeathInvestigation>();
}
