import {
  afterEveryRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  ElementRef,
  Inject,
  signal,
  ViewChild
} from '@angular/core';
import {MatButton} from "@angular/material/button";
import {MatIcon} from "@angular/material/icon";
import {ModuleHeaderConfig} from "../../../../../providers/module-header-config";
import {MAT_DIALOG_DATA, MatDialog, MatDialogConfig, MatDialogRef} from "@angular/material/dialog";
import {DragAndDropDirective} from "../../directives/drag-and-drop.directive";
import JSZip, {file} from "jszip";
import {FileSizePipe} from "../../pipes/file-size.pipe";
import {FilenameShortenerPipe} from "../../pipes/filename-shortener.pipe";
import {FileTypePipe} from "../../pipes/file-type.pipe";

interface RejectedFile {
  name: string;
  reason: string;
}


export interface MultiFileUploadDialogData {
  height?: string;
  minHeight?: string;
  maxHeight?: string;
  width?: string;
}

@Component({
  selector: 'app-multi-file-upload',
  imports: [
    MatIcon,
    MatButton,
    DragAndDropDirective,
    FileSizePipe,
    FilenameShortenerPipe,
    FileTypePipe,
  ],
  templateUrl: './multi-file-upload.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './multi-file-upload.component.scss'
})
export class MultiFileUploadComponent {
  @ViewChild('attachments') attachment: ElementRef;
  @ViewChild('filesContainer') filesContainer?: ElementRef<HTMLDivElement>;
  private fileTypePipe: FileTypePipe = new FileTypePipe();
  constructor(
    @Inject('workflowSimulatorConfig') public config: ModuleHeaderConfig,
  @Inject(MAT_DIALOG_DATA) public data: {
      registrationId: string,
      userId: string,
      eventItemLinkId: string,
      width: string
      height: string
    },
    private dialogRef: MatDialogRef<any>,
  ) {
    afterEveryRender({
      write: () => {
        if (!this.shouldScrollFileList()) {
          return;
        }

        this.shouldScrollFileList.set(false);
        this.scrollFileListToBottom();
      },
    });
  }

  readonly fileList = signal<File[]>([]);
  MAX_TOTAL_SIZE: number = 2*(1024 * 1024);
  readonly ALLOWED_FILE_TYPES : string[] = [
    "zip", "pdf", "doc", "docx", "xls", "xlsx", "ppt", "pptx", "rtf", "txt", "png", "jpg", "jpeg"
  ]
  readonly totalFileSize = computed(() =>
    this.fileList().reduce((total, file) => total + file.size, 0)
  );
  readonly rejectedFiles = signal<RejectedFile[]>([]);
  private readonly shouldScrollFileList = signal(false);

  onFileChanged(event: Event) {
    const input = event.target as HTMLInputElement;
    this.addFiles(Array.from(input.files ?? []));
    input.value = '';
  }

  removeSelectedFile(index: number) {
    // Remove the selected item from the local list.
    this.fileList.update(files => files.filter((_, fileIndex) => fileIndex !== index));
  }

  selectFiles(incomingFiles: File[]) {
    this.addFiles(incomingFiles);
  }

  private addFiles(incomingFiles: File[]) {
    const rejectedFiles: RejectedFile[] = [];
    const acceptedFiles: File[] = [];

    for (const file of incomingFiles) {
      const invalidExtension = this.fileTypePipe.transform(file, this.ALLOWED_FILE_TYPES);
      if (invalidExtension != null) {
        rejectedFiles.push({
          name: file.name,
          reason: `${invalidExtension} is not a supported file type`,
        });
        continue;
      }
      if (file.size >= this.MAX_TOTAL_SIZE) {
        rejectedFiles.push({
          name: file.name,
          reason: 'At or above the 2 MB limit',
        });
        continue;
      }
      if (!this.fileList().some(existingFile => existingFile.name === file.name)
        && !acceptedFiles.some(acceptedFile => acceptedFile.name === file.name)) {
        acceptedFiles.push(file);
      }
    }

    if (rejectedFiles.length > 0) {
      this.rejectedFiles.update(existingFiles => {
        const combinedFiles = [...existingFiles, ...rejectedFiles];
        return Array.from(
          new Map(combinedFiles.map(rejectedFile => [
            `${rejectedFile.name}:${rejectedFile.reason}`,
            rejectedFile,
          ])).values()
        );
      });
    }

    if (acceptedFiles.length === 0) {
      return;
    }

    this.fileList.update(files => [...files, ...acceptedFiles]);
    this.shouldScrollFileList.set(true);
  }

  private scrollFileListToBottom() {
    const container = this.filesContainer?.nativeElement;
    if (!container) {
      return;
    }

    container.scrollTo({
      top: container.scrollHeight,
      behavior: 'smooth',
    });
  }

  async zipFiles(fileList: File[], archiveName: string): Promise<File> {
    let zip = new JSZip();
    fileList.forEach(file => zip.file(file.name, file));
    const content = await zip.generateAsync({ type: 'blob' });
    return new File([content], archiveName, { type: 'application/zip' });
  }

  onUploadFiles(){
    this.fileList.update(files =>
      files.filter(file => this.fileTypePipe.transform(file, this.ALLOWED_FILE_TYPES) == null)
    );
    if(this.MAX_TOTAL_SIZE < this.totalFileSize()){
      console.warn("Max file size is exceeded. Cannot upload files.");
      return;
    }
    else if(this.fileList().length == 0){
      console.warn("No files selected for upload");
      return;
    }
    else {
      this.zipFiles(this.fileList(), 'archive.zip') //we can append to the name whatever we want and pass it to dialog data
        .then(archive => this.dialogRef.close({file: archive}))
    }
  }

  onClose() {
    this.fileList.set([]);
    this.rejectedFiles.set([]);
    this.dialogRef.close();
  }

  protected readonly file = file;
}


export function openMultiFileUpload(dialog: MatDialog, dialogData: MultiFileUploadDialogData) {

  const config = new MatDialogConfig();

  config.autoFocus = true;
  config.data = {
    ...dialogData
  }

  const dialogRef = dialog.open(MultiFileUploadComponent, config.data);

  return dialogRef.afterClosed();
}
