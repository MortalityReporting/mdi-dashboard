import {Injectable, signal} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';

import {Observable} from 'rxjs';
import {FhirResource} from "../../fhir-util";
import {ConfigService} from "../../../config/config.service";

/** Display formats supported by the FHIR Explorer. */
export type FhirExplorerStructure = 'narrative' | 'json' | 'xml';

/** Validates display format values before using them as a format. */
function isFhirExplorerStructure(value: string | null): value is FhirExplorerStructure {
  return value === 'narrative' || value === 'json' || value === 'xml';
}

@Injectable({
  providedIn: 'root'
})
/** Shared state and API access for the FHIR Explorer. */
export class FhirExplorerService {

  /** Resource currently selected by a FHIR-linked field. */
  private readonly _fhirResource = signal<FhirResource | undefined>(undefined);
  readonly fhirResource = this._fhirResource.asReadonly();

  /** Current display format; every newly selected resource starts in JSON format. */
  private readonly _selectedStructure = signal<FhirExplorerStructure>('json');
  readonly selectedStructure = this._selectedStructure.asReadonly();

  /** Endpoint used to convert a FHIR resource to XML. */
  apiUrl: string;

  constructor(private configService: ConfigService, private http:HttpClient) {
    this.apiUrl =`${this.configService.getApiUrl('fhirValidatorUrl')}$convert`
  }

  /** Updates the resource displayed by the explorer. */
  setSelectedFhirResource(fhirResource: FhirResource): void {
    this._fhirResource.set(fhirResource);
    this._selectedStructure.set('json');
  }

  /** Updates the selected display format for the currently displayed resource. */
  setSelectedStructure(structure: string): void {
    if (!isFhirExplorerStructure(structure)) {
      return;
    }

    this._selectedStructure.set(structure);
  }

  /** Resets the explorer display to its default format when the panel opens. */
  resetSelectedStructure(): void {
    this._selectedStructure.set('json');
  }

  /** Sends a FHIR resource to the validator service for XML conversion. */
  translateToXml( resource: any ): Observable<any> {
    const body = {"resourceType": "Parameters", "parameter": [
      {
        "name": "resource",
        "resource": resource
      }
    ]};

    const options  = {
      responseType: 'text' as 'text',
      headers: new HttpHeaders({
        'Accept': 'application/xml'
      })
    };

    return this.http.post(this.apiUrl, body, options );
  }

}
