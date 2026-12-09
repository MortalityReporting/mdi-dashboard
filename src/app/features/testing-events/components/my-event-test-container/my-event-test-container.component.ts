import {Component, EventEmitter, Inject, Input, Output, signal, ChangeDetectionStrategy} from '@angular/core';
import {HttpEventType} from '@angular/common/http';
import {Router} from "@angular/router";
import {MatDialog} from "@angular/material/dialog";
import {EventManagerService} from "../../services/event-manager.service";
import {Registration} from "../../models/registration";
import {EventModule} from "../../models/event-module";
import {RegistrationDisplayItem} from "../../models/registration-display";
import {TestStatusCodes} from "../../models/test-status";
import {ModuleHeaderConfig} from "../../../../providers/module-header-config";
import {UpdateAction} from "../../models/update-action";
import {filter, finalize} from "rxjs/operators";
import {UtilsService} from "../../../../service/utils.service";
import {
  MultiFileUploadComponent
} from "../../multi-file-upload/components/multi-file-upload/multi-file-upload.component";
import { OnboardingComponent } from '../../../tests/components/onboarding/onboarding.component';
import { SearchEdrsComponent } from '../../../tests/components/search-edrs/search-edrs.component';
import { ValidationComponent } from '../../../tests/components/validation/validation.component';
import { WorkflowIgDevelopmentComponent } from '../../../tests/components/workflow-ig-development/workflow-ig-development.component';
import { GenericFileSubmissionComponent } from '../../../tests/components/generic-file-submission/generic-file-submission.component';
import { MatButton } from '@angular/material/button';
import { MatIcon } from '@angular/material/icon';
import { MatProgressSpinner } from '@angular/material/progress-spinner';

@Component({
    selector: 'my-event-test-container',
    templateUrl: './my-event-test-container.component.html',
    styleUrls: ['../my-event.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
      OnboardingComponent,
      SearchEdrsComponent,
      ValidationComponent,
      WorkflowIgDevelopmentComponent,
      GenericFileSubmissionComponent,
      MatButton,
      MatIcon,
      MatProgressSpinner
    ]
})
export class MyEventTestContainerComponent {

  @Output() updateStatus = new EventEmitter<UpdateAction>()
  @Output() exitTest = new EventEmitter()
  @Input() userId: string;
  currentRegistration: Registration;
  currentEvent: EventModule;
  @Input() registrationDisplayItem: RegistrationDisplayItem;
  isUploading = signal(false);


  constructor(private router: Router, public dialog: MatDialog,
              private eventManager: EventManagerService,
              private utilsService: UtilsService,
              @Inject('workflowSimulatorConfig') public config: ModuleHeaderConfig,
              ) {
    // const state = this.router.getCurrentNavigation().extras.state
    // this.registrationDisplayItem = state['displayItem'];
    // this.userId = state['userId'];

    const currentRegistration$ = this.eventManager.currentRegistration$;
    const currentEvent$ = this.eventManager.currentEvent$;

    currentRegistration$.subscribe({
      next: value => {this.currentRegistration = value}
    });
    currentEvent$.subscribe({
      next: value => {this.currentEvent = value}
    });
  }

  onTestCompleted(){
    // TODO: Switch to status handler
    this.onUpdateStatus(TestStatusCodes.complete);
  }


  openMultifileUpload() {
    const dialogRef = this.dialog.open(MultiFileUploadComponent,
      {
        width: "512px",
        minHeight: "min(500px, calc(100vh - 48px))",
        maxHeight: "calc(100vh - 32px)",
      });
    dialogRef.afterClosed().pipe(
      filter((result: any) => result?.file !== undefined)
    ).subscribe(result => {
      this.startUpload(result.file);
    });
  }

  startUpload(file: File) {
    this.isUploading.set(true);
    const upload$ = this.eventManager.uploadDocument(file, this.currentEvent.machineReadableName);
    upload$.pipe(
      finalize(() => this.isUploading.set(false))
    ).subscribe({
      next: value => {
        if (value.type !== HttpEventType.Response) {
          return;
        }
        this.utilsService.showSuccessMessage("The file was uploaded successfully");
        const attachment = `${value['body']['bucket']}/${value['body']['filename']}`
        this.onUpdateStatus(TestStatusCodes.reviewPending, attachment)
      },
      error: err => {
        this.utilsService.showErrorMessage("An error occurred while attempting to upload the file to the server");
        console.error(err)
      }
    })
    // this.eventManager.uploadDocument(file, this.userId, this.currentRegistration.id).pipe(
    //   mergeMap( (documentReference: any) => {
    //       console.log(documentReference)
    //       //const update$ = this.eventManager.updateTestStatus(this.data.eventItemLinkId, TestStatus.reviewPending, documentReference)
    //       //return update$;
    //       return documentReference;
    //     }
    //   )
    // ).subscribe({
    //   next: value => {
    //     console.log(value);
    //   }
    // })
  }

  onUpdateStatus(status: any, attachment?: string) {
    let data: UpdateAction = {status: status}
    if (attachment) {
      data.attachment = attachment
    }
    this.updateStatus.emit(data); //TODO: If the test status up date is before the emit, emit doesn't fire?
    this.registrationDisplayItem.testStatus = status;
  }

  onExitTest() {
    this.exitTest.emit();
  }
}
