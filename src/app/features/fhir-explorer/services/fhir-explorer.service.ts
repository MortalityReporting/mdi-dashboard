import {Injectable, signal} from '@angular/core';
import {HttpClient, HttpHeaders} from '@angular/common/http';

import {Observable} from 'rxjs';
import {FhirResource} from "../../fhir-util";
import {ConfigService} from "../../../config/config.service";

/** Display formats supported by the FHIR Explorer. */
export type FhirExplorerStructure = 'narrative' | 'json' | 'xml';

/** Session-storage key used to preserve the user's selected display format. */
const FHIR_EXPLORER_STRUCTURE_STORAGE_KEY = 'raven.fhirExplorer.structure';

/** Validates values read from session storage before using them as a format. */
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

  /** User-selected display format, restored from session storage on startup. */
  private readonly _selectedStructure = signal<FhirExplorerStructure>(this.readStoredStructure());
  readonly selectedStructure = this._selectedStructure.asReadonly();

  /** Endpoint used to convert a FHIR resource to XML. */
  apiUrl: string;

  constructor(private configService: ConfigService, private http:HttpClient) {
    this.apiUrl =`${this.configService.getApiUrl('fhirValidatorUrl')}$convert`
  }

  /** Updates the resource displayed by the explorer. */
  setSelectedFhirResource(fhirResource: FhirResource): void {
    this._fhirResource.set(fhirResource);
  }

  /** Updates and persists the selected display format. */
  setSelectedStructure(structure: string): void {
    if (!isFhirExplorerStructure(structure)) {
      return;
    }

    this._selectedStructure.set(structure);

    try {
      window.sessionStorage.setItem(FHIR_EXPLORER_STRUCTURE_STORAGE_KEY, structure);
    } catch {
      // Session storage can be unavailable in restricted browser contexts.
    }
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

  /** Reads the persisted display format, falling back to Narrative when unavailable. */
  private readStoredStructure(): FhirExplorerStructure {
    try {
      const storedStructure = typeof window === 'undefined'
        ? null
        : window.sessionStorage.getItem(FHIR_EXPLORER_STRUCTURE_STORAGE_KEY);

      return isFhirExplorerStructure(storedStructure) ? storedStructure : 'narrative';
    } catch {
      return 'narrative';
    }
  }

}
