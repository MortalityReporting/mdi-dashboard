import {RecordViewerHeader, RecordViewerIdentifier} from './record-viewer-record';

export class ToxHeader implements RecordViewerHeader {
  fullName: string;
  reportDate: string;
  toxCaseNumber: string;
  toxCaseSystem: string;

  get recordDate(): string {
    return this.reportDate;
  }

  get caseNumber(): RecordViewerIdentifier {
    return {
      value: this.toxCaseNumber,
      system: this.toxCaseSystem,
      type: 'tox-lab-case-number'
    };
  }
}
