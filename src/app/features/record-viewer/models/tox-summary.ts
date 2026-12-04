import {Address, FhirResource} from "../../fhir-util";
import {RecordDemographics} from './record-viewer-record';

/**
 * @field mdiCaseNumber - The MDI Tracking Number linked to an MDI-to-EDRS record.
 * @field certifier - The primary performer considered the certifying Toxicologist and the Tox Lab details.
 * @field performers - A full list of all performers included in the Diagnostic Report.
 */
export class ToxSummary {
  patientId: string;
  mdiCaseNumber: string;
  demographics: ToxDemographics;
  certifier?: CertifierAndOrganization;
  performers: Performer[];
  specimens: Specimen[];
  results: LabResult[];
  conclusion: string;
  diagnosticReportResource: FhirResource;
}

export class ToxDemographics implements RecordDemographics {
  birthDate: string;
  gender: string;
  race: string;
  ethnicity: string;
  address: Address;
  patientResource: FhirResource;
}

export class CertifierAndOrganization {
  constructor(certifyingToxicologist: Performer,
    organizationName?: string, organizationAddress?: string, organizationResource?: FhirResource
  ) {
    this.certifyingToxicologist = certifyingToxicologist;
    if (organizationName) this.organizationName = organizationName;
    if (organizationAddress) this.organizationAddress = organizationAddress;
    if (organizationResource) this.organizationResource = organizationResource;
  }
  certifyingToxicologist: Performer;
  organizationName?: string;
  organizationAddress?: string;
  organizationResource?: FhirResource;
}

export class Performer {
  constructor(name: string, practitionerResource: FhirResource) {
    this.name = name;
    this.resource = practitionerResource;
  }
  name: string;
  resource: FhirResource;
}

export class Specimen {
  constructor(
    type: string, site: string, identifier: string, collected: string,
    received: string, condition: string, container: string, note: string,
    specimenResource: FhirResource
  ) {
    this.type = type;
    this.site = site;
    this.identifier = identifier;
    this.collected = collected;
    this.received = received;
    this.condition = condition;
    this.container = container;
    this.note = note;
    this.resource = specimenResource;
  }
  type: string;
  site: string;
  identifier: string;
  collected: string;
  received: string;
  condition: string;
  container: string;
  note: string;
  resource: FhirResource;
}

export class LabResult {
  constructor(test: string, value: string, date: string, specimen: string, observationResource: FhirResource) {
    this.test = test;
    this.value = value;
    this.date = date;
    this.specimen = specimen;
    this.resource = observationResource;
  }
  test: string;
  value: string; // TODO: Add additional value types.
  date: string;
  specimen: string;
  resource: FhirResource;
}
