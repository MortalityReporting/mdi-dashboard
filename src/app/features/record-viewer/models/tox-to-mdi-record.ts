import {ToxHeader} from "./tox-header";
import {ToxSummary} from "./tox-summary";
import {Bundle} from "../../fhir-util";
import {RecordViewerRecord} from './record-viewer-record';

export class ToxToMdiRecord implements RecordViewerRecord<ToxHeader, ToxSummary, Bundle> {
  readonly workflow = 'tox-to-mdi' as const;

  constructor(
    readonly toxHeader: ToxHeader,
    readonly toxSummary: ToxSummary,
    readonly toxLabId: string,
    readonly mdiCaseNumber: string,
    readonly messageBundle: Bundle
  ) {
  }

  get header(): ToxHeader {
    return this.toxHeader;
  }

  get summary(): ToxSummary {
    return this.toxSummary;
  }

  get source(): Bundle {
    return this.messageBundle;
  }
}
