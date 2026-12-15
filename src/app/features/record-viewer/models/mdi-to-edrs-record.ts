import {CaseHeader} from "./case-header";
import {CaseSummary} from "./case-summary";
import {ToxRecordStub} from "./tox-record-stub";
import {FhirResource} from '../../fhir-util';
import {RecordViewerRecord} from './record-viewer-record';

export class MdiToEdrsRecord implements RecordViewerRecord<CaseHeader, CaseSummary, FhirResource> {
  readonly workflow = 'mdi-to-edrs' as const;

  constructor(
    readonly caseHeader: CaseHeader,
    readonly caseSummary: CaseSummary,
    readonly compositionId: string,
    readonly mdiCaseNumber: string,
    readonly documentBundle: FhirResource,
    readonly relatedToxicology: ToxRecordStub[]
  ) {
  }

  get header(): CaseHeader {
    return this.caseHeader;
  }

  get summary(): CaseSummary {
    return this.caseSummary;
  }

  get source(): FhirResource {
    return this.documentBundle;
  }
}
