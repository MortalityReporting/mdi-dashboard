import {Component, input, ChangeDetectionStrategy} from '@angular/core';
import {Author} from "../../../models/case-header";
import { RecordViewerFieldComponent } from '../../shared/record-viewer-field/record-viewer-field.component';
import { SetFhirExplorerDirective } from '../../../../fhir-explorer/directives/set-fhir-explorer.directive';

@Component({
    selector: 'record-viewer-mdi-to-edrs-viewer-practitioner-card',
    templateUrl: './mdi-to-edrs-viewer-practitioner-card.component.html',
    styleUrls: ['../mdi-to-edrs-viewer.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [RecordViewerFieldComponent, SetFhirExplorerDirective]
})
export class MdiToEdrsViewerPractitionerCardComponent {
  readonly practitioner = input<Author>();

}
