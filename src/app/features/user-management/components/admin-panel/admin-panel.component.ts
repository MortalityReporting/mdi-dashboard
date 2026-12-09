import {Component, OnInit, signal, ChangeDetectionStrategy} from '@angular/core';
import {UserProfileManagerService} from "../../services/user-profile-manager.service";
import {AuthService} from '@auth0/auth0-angular';

import {DashboardApiInterfaceService} from "../../../dashboard-api";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {mergeMap, ReplaySubject, share, switchMap} from "rxjs";
import {EventManagerService, TestStatusCodes} from "../../../testing-events";
import {UtilsService} from "../../../../service/utils.service";
import {UpdateAction} from "../../../testing-events/models/update-action";
import {EventTableComponent} from "../event-table/event-table.component";
import {ErrorFrameComponent} from "../error-frame/error-frame.component";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {AsyncPipe} from "@angular/common";
import {MatFormFieldModule} from "@angular/material/form-field";
import {MatSelectModule} from "@angular/material/select";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";

@Component({
    selector: 'app-admin-panel',
    templateUrl: './admin-panel.component.html',
    styleUrls: ['./admin-panel.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
  imports: [
    EventTableComponent,
    ErrorFrameComponent,
    MatProgressSpinnerModule,
    AsyncPipe,
    MatFormFieldModule,
    MatSelectModule,
    MatIconModule,
    MatButtonModule,
  ]
})
export class AdminPanelComponent implements OnInit {
  currentUser: any;
  testEvents = signal<any>(undefined);
  error: any = undefined;
  selectedEvent = signal<any>(null);
  selected: any;
  refreshTrigger$ = new ReplaySubject(1);
  isLoading = false;

  constructor(
      private userProfileManager: UserProfileManagerService,
      public auth: AuthService,
      private dashboardApiInterface: DashboardApiInterfaceService,
      protected eventManager: EventManagerService,
      private utilsService: UtilsService) {

    this.userProfileManager.currentUser$.subscribe({next: value => {this.currentUser = value;}});
  }
  ngOnInit(): void {
    let adminPanelData$ = this.refreshTrigger$.pipe(
      switchMap(() => this.dashboardApiInterface.getAdminPanelData()),
      share()
    );

    // Initial call to "refresh".
    this.refreshTrigger$.next(1);

    adminPanelData$.subscribe({
      next: value => {
        this.error = undefined;
        this.testEvents.set(value['events']);
        if(!this.selectedEvent()){
          this.selectedEvent.set(this.testEvents()[0]);
        }
        else {
          this.selectedEvent.set(this.testEvents().find(testEvent => testEvent.id == this.selectedEvent().id));
        }
      },
      error: (e) => {
        this.testEvents.set(undefined);
        console.error(e)
        this.error = e;
      }
    })
  }

  updateStatusToComplete(userEventRegistrationId: string, currentItemLinkId: string) {
    this.isLoading = true;
    let updateStatus$ = this.eventManager.getUserEventRegistrationById(userEventRegistrationId).pipe(
      mergeMap(response => {
        console.log(response)
        const updateAction: UpdateAction = { status: TestStatusCodes.complete }
        return this.eventManager.updateTestStatus(response, currentItemLinkId, updateAction)
      })
    );
    updateStatus$.subscribe({
      next: value => {
        this.refreshTrigger$.next(1);
        this.isLoading = false;
      },
      error: err => {
        console.error(err);
        this.utilsService.showErrorMessage("Server error updating the test status");
        this.isLoading = false;
      }
    })
  }

  exportToPdf(event){
    const pdfBlob = this.generateAutoTablePDF(event);
    const downloadLink = document.createElement('a');
    downloadLink.href = window.URL.createObjectURL(pdfBlob);
    downloadLink.download = `${event.title}.pdf`;

    // Trigger the download
    downloadLink.click();
    downloadLink.remove()
  }

  private generateAutoTablePDF(testEvent){
    let pdf = new jsPDF("landscape");
    const reportTitle = testEvent.title;
    pdf.setFontSize(6);
    pdf.setTextColor(119, 119, 119);
    pdf.setFontSize(12);
    pdf.setTextColor(50, 50, 50);
    pdf.text(reportTitle, 14, 12);
    autoTable(pdf, {
      body: testEvent.rows.map(this.addKeySuffix),
      columns: this.getAutoTableColumns(testEvent)
    });
    return new Blob([pdf.output('blob')]);
  }

  /**
   * Flatten the event data and append "str" to the numeric keys (tests in this case)
   * @param testEvent
   * @private
   */
  private getAutoTableColumns(testEvent) {
    return [
      {"header": "User", "dataKey": "name"},
      {"header": "Email", "dataKey": "email"},
      ...Object.entries(testEvent.cols).map(([key, header]) => ({
        header,
        dataKey: `${key}str` //jspdf autotable does not recognize numeric keys, so we add suffix "str" by hand
      })),
    ];
  }

  /**
   * jspdf autoTable does not recognize numeric keys, so we add suffix "str" by hand
   * @param obj
   * @private
   */
  private addKeySuffix(obj) { //
    const newObj = {};
    for (const key in obj) {
      if (key !== "name" && key !== "email") {
        newObj[`${key}str`] = obj[key];
      } else {
        newObj[key] = obj[key];
      }
    }
    return newObj;
  }

  onTestingEventUpdated(event: any) {
    this.updateStatusToComplete(event.userEventRegistrationId, event.currentItemLinkId);
  }
}
