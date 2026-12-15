import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {CaseAdminInfo} from "../../../../models/dcr-record";
import { RecordViewerFieldComponent } from '../../../shared/record-viewer-field/record-viewer-field.component';
import { SetFhirExplorerDirective } from '../../../../../fhir-explorer/directives/set-fhir-explorer.directive';


@Component({
    selector: 'app-dcr-content-case-admin-info',
    templateUrl: './dcr-content-case-admin-info.component.html',
    styleUrl: './dcr-content-case-admin-info.component.css',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class DcrContentCaseAdminInfoComponent{
  caseAdminInfo = input<CaseAdminInfo>()
}
