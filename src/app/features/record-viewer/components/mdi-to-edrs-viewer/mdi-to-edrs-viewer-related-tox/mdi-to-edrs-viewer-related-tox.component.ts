import {AfterViewInit, Component, Inject, input, OnInit, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import { MatSort, MatSortHeader } from "@angular/material/sort";
import {Router} from "@angular/router";
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow } from "@angular/material/table";
import {ModuleHeaderConfig} from "../../../../../providers/module-header-config";
import {AppConfiguration} from "../../../../../providers/app-configuration";
import {ToxRecordStub} from "../../../models/tox-record-stub";

@Component({
    selector: 'record-viewer-mdi-to-edrs-viewer-related-tox',
    templateUrl: './mdi-to-edrs-viewer-related-tox.component.html',
    styleUrls: ['../mdi-to-edrs-viewer.component.scss', '../../../record-viewer-styles.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow]
})
export class MdiToEdrsViewerRelatedToxComponent implements OnInit {
  readonly toxicologyRecordList = input<ToxRecordStub[]>([]);
  @ViewChild(MatSort) set matSort(sort: MatSort) {
    this.dataSource.sort = sort;
  };

  dataSource: MatTableDataSource<ToxRecordStub>;
  displayedColumns = ["date", "toxCaseNumber", "toxCaseSystem"];

  constructor(
    private router: Router,
    @Inject('config') public config: ModuleHeaderConfig,
    @Inject('appConfig') public appConfig: AppConfiguration
    ) { }

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource<ToxRecordStub>(this.toxicologyRecordList());
  }

  onRowClicked(row: ToxRecordStub): void {
    this.router.navigateByUrl("/" + this.appConfig.modules['recordViewer'].route + "/tox/" + encodeURIComponent(row.toxCaseSystem + "|" + row.toxCaseNumber));
  }
}
