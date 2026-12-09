import {Injectable} from '@angular/core';
import {BehaviorSubject, map, Observable, single} from "rxjs";
import {Bundle, FhirClientService, FhirResource, QuestionnaireResponse} from "../../fhir-util";
import {EventModule} from "../models/event-module";
import {AttachmentUploadResponse, DashboardApiInterfaceService} from "../../dashboard-api";
import {Registration} from "../models/registration";
import {HttpEvent} from "@angular/common/http";
import {UpdateAction} from "../models/update-action";

@Injectable({
  providedIn: 'root'
})
export class EventManagerService {

  private currentEvent = new BehaviorSubject<EventModule>(undefined);
  currentEvent$ = this.currentEvent.asObservable();
  private currentRegistration = new BehaviorSubject<Registration>(undefined);
  currentRegistration$ = this.currentRegistration.asObservable();

  constructor(private fhirClient: FhirClientService, private dashboardApi: DashboardApiInterfaceService) {

  }

  getAllEvents(): Observable<EventModule[]> {
    return this.fhirClient.search("Questionnaire", "", true).pipe(
      map((results: FhirResource[] | Bundle) => {
        let events: EventModule[] = [];
        (results as FhirResource[])?.map(
          (entry: any) => events.push(EventModule.constructFromFHIR(entry))
        );
        return events;
      }),
      single()
    );
  }

  getAllRegistrations(fhirId: string, eventModules: EventModule[]): Observable<Registration[]> {
    return this.fhirClient.search("QuestionnaireResponse", `?subject=Practitioner/${fhirId}`, true).pipe(
      map((results: FhirResource[] | Bundle) => {
        let registrations: Registration[] = [];
        (results as FhirResource[])?.map(
          (entry: any) => registrations.push(entry)
        );
        return registrations;
      }),
      single()
    );
  }

  matchRegistrationToEvent(registration: Registration, eventModules: EventModule[]): EventModule {
    return eventModules.find((eventModule: EventModule) => registration.questionnaire.endsWith(eventModule.fhirId));
  }

  setCurrentEvent(eventModule: EventModule) { this.currentEvent.next(eventModule); }
  setCurrentRegistration(eventRegistration: Registration) { this.currentRegistration.next(eventRegistration); }

  createNewRegistration(questionnaireResponse: QuestionnaireResponse): Observable<any> {
    //TODO: Move to Dashboard API
    return this.fhirClient.create("QuestionnaireResponse", questionnaireResponse);
  }

  getUserEventRegistrationById(userEventRegistrationId: string): Observable<any> {
    return this.fhirClient.read("QuestionnaireResponse", userEventRegistrationId);
  }

  uploadDocument(file: File, eventId: string, testId: string): Observable<HttpEvent<AttachmentUploadResponse>> {
    // The API derives the uploading user from the Auth0 access token.
    return this.dashboardApi.uploadFile(file, eventId, testId);
  }

  getAttachment(eventId: string, testId: string, userId: string): Observable<Blob> {
    return this.dashboardApi.downloadAttachment(eventId, testId, userId);
  }

  updateTestStatus(registration: Registration, linkId: string, data: UpdateAction): Observable<FhirResource> {
    let itemToUpdate = registration.item.find(item => item.linkId === linkId);
    itemToUpdate.answer[0].valueCoding.code = data.status;
    // TODO: Add attachment extension here.
    if (data.attachment !== undefined) {
      itemToUpdate.extension = [{
        "url": "attachment",
          "valueAttachment": {
            "url": data.attachment
          }
        }]
    }
    //registration.updateStatus(linkId, newStatus); // TODO: Figure out why this method doesn't work.
    console.log(registration);
    return this.fhirClient.update("QuestionnaireResponse", registration);
  }

}
