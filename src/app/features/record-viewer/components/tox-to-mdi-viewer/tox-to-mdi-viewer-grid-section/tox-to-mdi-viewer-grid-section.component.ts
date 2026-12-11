import {AfterViewInit, Component, input, OnInit, ViewChild, ChangeDetectionStrategy} from '@angular/core';
import { MatSort, MatSortHeader } from "@angular/material/sort";
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow } from "@angular/material/table";
import {FhirExplorerService} from "../../../../fhir-explorer/services/fhir-explorer.service";

@Component({
    selector: 'record-viewer-tox-to-mdi-viewer-grid-section',
    templateUrl: './tox-to-mdi-viewer-grid-section.component.html',
    styleUrls: ['../tox-to-mdi-viewer.component.css'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [MatTable, MatSort, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatSortHeader, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow]
})
export class ToxToMdiViewerGridSectionComponent implements OnInit {
  readonly data = input<any[]>();
  readonly columns = input<string[]>([]);
  @ViewChild(MatSort) set matSort(sort: MatSort) {
    this.dataSource.sort = sort;
  };  dataSource: MatTableDataSource<any>;
  displayedColumns;

  constructor(private fhirExplorerService: FhirExplorerService) { }

  ngOnInit(): void {
    this.dataSource = new MatTableDataSource<any>(this.data());
    this.displayedColumns = this.columns();
  }

  capitalizeColumnHeader(column: string): string {
    return column.charAt(0).toUpperCase() + column.slice(1);
  }

  onRowClicked(row: any) {
    // TODO: This should happen in the component
    this.fhirExplorerService.setSelectedFhirResource(row.resource);
  }
}
