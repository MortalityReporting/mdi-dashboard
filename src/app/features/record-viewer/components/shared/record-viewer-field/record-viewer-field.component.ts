import {ChangeDetectionStrategy, Component, input} from '@angular/core';

@Component({
  selector: 'app-record-viewer-field',
  templateUrl: './record-viewer-field.component.html',
  styleUrl: './record-viewer-field.component.scss',
  changeDetection: ChangeDetectionStrategy.Eager
})
/** Displays one read-only labelled value shared by all record-viewer workflows. */
export class RecordViewerFieldComponent {
  readonly label = input<string>('');
  readonly value = input<string | number | null>();

  private static counter = 0;
  protected readonly elementId = `record-viewer-field-${++RecordViewerFieldComponent.counter}`;
}
