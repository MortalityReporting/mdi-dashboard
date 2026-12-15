import {Component, ViewChild, ChangeDetectionStrategy, input, output, effect} from '@angular/core';
import {MatSort, MatSortModule} from "@angular/material/sort";
import {MatTableDataSource, MatTableModule} from "@angular/material/table";
import {EventManagerService, TestStatusCodes, TestStatusDictionary} from "../../../testing-events"
import {MatDialog} from "@angular/material/dialog";
import {MatTooltipModule} from "@angular/material/tooltip";
import {MatIconModule} from "@angular/material/icon";
import {MatButtonModule} from "@angular/material/button";
import {openConfirmationDialog} from "../../../../components/widgets/confirmation-dialog/conformation-dialog.component";
import {AdminPanelEvent, AdminPanelRow} from "../../../dashboard-api";

@Component({
    selector: 'app-event-table',
    templateUrl: './event-table.component.html',
    styleUrls: ['./event-table.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        MatTableModule,
        MatSortModule,
        MatTooltipModule,
        MatIconModule,
        MatButtonModule
    ]
})
export class EventTableComponent {
  testingEvent = input.required<AdminPanelEvent>();
  testingEventUpdated = output<{
    userEventRegistrationId: string;
    currentItemLinkId: string;
  }>();

  dataSource: MatTableDataSource<AdminPanelRow>;
  displayedColumns: string[];
  columnDictionary: Record<string, string> = {};

  TestStatusDictionary = TestStatusDictionary;

  @ViewChild(MatSort) set matSort(sort: MatSort) {
    this.dataSource.sort = sort;
  };

  constructor(private dialog: MatDialog, private eventManagementService: EventManagerService) {
    effect(() => {
      const event = this.testingEvent();
      if(event){
        this.columnDictionary = event['cols'];
        this.displayedColumns = this.parseColKeys(event);
        this.dataSource = new MatTableDataSource<AdminPanelRow>(event.rows)
      }
    });
  }

  capitalizeColumnHeader(column: string): string {
    return column.charAt(0).toUpperCase() + column.slice(1);
  }

  parseColKeys(event: AdminPanelEvent): string[] {
    const headers = event['cols'];
    let headerDisplays = ["user", "email"];
    for (const key in headers) {
      headerDisplays.push(key);
    }
    return headerDisplays;
  }

  getStatus(row: AdminPanelRow, columnId: string): string {
    const status = row.statuses.find(item => item.colId === columnId)?.value;
    return status && status in TestStatusDictionary ? status : TestStatusCodes.notStarted;
  }

  getAttachment(row: AdminPanelRow, columnId: string): string | null {
    return row.statuses.find(item => item.colId === columnId)?.attachment ?? null;
  }


  onMarkTestComplete(userEventRegistrationId: string, currentItemLinkId: string) {
    openConfirmationDialog(
      this.dialog,
      {
        title: "Complete Test",
        content: `This will update the status of the test to "Complete". Do you want to proceed?`,
        primaryActionBtnTitle: "Yes",
        secondaryActionBtnTitle: "No",
        width: "25em",
        isPrimaryButtonLeft: true
      })
      .subscribe(
        action => {
          if (action == 'primaryAction') {
      this.testingEventUpdated.emit({userEventRegistrationId: userEventRegistrationId, currentItemLinkId: currentItemLinkId });
          }
        }
      );
  }

  onDownloadFile(currentItemLinkId: string, element) {
    const eventId = this.testingEvent()?.id;
    const userId = element?.userId;

    if (!eventId || !currentItemLinkId || !userId) {
      console.error('Unable to download attachment: missing event, test, or user identifier.');
      return;
    }

    this.eventManagementService.getAttachment(eventId, currentItemLinkId, userId).subscribe({
      next: value => {
        const downloadUrl = window.URL.createObjectURL(value);
        const link = document.createElement('a');
        link.href = downloadUrl;
        link.download = `${currentItemLinkId}.zip`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(downloadUrl);
      },
      error: error => console.error('Unable to download attachment', error)
    });
  }
}
