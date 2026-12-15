import {Address, FhirResource} from '../../fhir-util';

/** Identifies the workflow that produced a record-viewer model. */
export type RecordViewerWorkflow = 'mdi-to-edrs' | 'tox-to-mdi' | 'dcr';

/** Common shape for case/report identifiers displayed by record viewers. */
export interface RecordViewerIdentifier {
  readonly value: string;
  readonly system?: string;
  readonly type?: string;
}

/** Header fields shared by all record-viewer workflows. */
export interface RecordViewerHeader {
  readonly fullName: string;
  readonly recordDate: string;
  readonly caseNumber: RecordViewerIdentifier;
}

/** Common demographic fields shared by MDI, toxicology, and DCR records. */
export interface RecordDemographics {
  readonly birthDate: string;
  readonly gender: string;
  readonly race: string;
  readonly ethnicity: string;
  readonly address: Address;
  readonly patientResource: FhirResource;
}

/** Common root contract for a loaded record-viewer document. */
export interface RecordViewerRecord<
  THeader extends RecordViewerHeader,
  TSummary,
  TSource extends FhirResource = FhirResource
> {
  readonly workflow: RecordViewerWorkflow;
  readonly header: THeader;
  readonly summary: TSummary;
  readonly source: TSource;
}
