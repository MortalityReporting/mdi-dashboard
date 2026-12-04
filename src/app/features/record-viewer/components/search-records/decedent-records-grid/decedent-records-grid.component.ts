import {
  Component,
  OnInit,
  ViewChild,
  Inject,
  Output,
  EventEmitter,
  signal,
  ChangeDetectionStrategy
} from '@angular/core';
import {DecedentService} from "../../../services/decedent.service";
import {Router} from "@angular/router";
import { DatePipe, TitleCasePipe } from "@angular/common";
import {ModuleHeaderConfig} from "../../../../../providers/module-header-config";
import { MatTableDataSource, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow } from "@angular/material/table";
import {AppConfiguration} from "../../../../../providers/app-configuration";
import {FHIRProfileConstants} from "../../../../../providers/fhir-profile-constants";
import {MatPaginator, PageEvent} from "@angular/material/paginator";
import { FormGroup, FormBuilder, FormControl, FormsModule, ReactiveFormsModule } from "@angular/forms";
import {DeathDateRange} from "../../../models/death-date-range";
import {GridSearchParams} from "../../../models/grid-search-params";
import {AppConstants} from "../../../../../providers/app-constants"
import { MatFormField, MatLabel, MatInput, MatHint, MatSuffix } from '@angular/material/input';
import { MatSelect, MatOption } from '@angular/material/select';
import { MatDateRangeInput, MatStartDate, MatEndDate, MatDatepickerToggle, MatDateRangePicker } from '@angular/material/datepicker';
import { MatButton } from '@angular/material/button';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { MatTooltip } from '@angular/material/tooltip';



export type Gender = 'male' | 'female' | 'unknown';


@Component({
    selector: 'record-viewer-decedent-records-grid',
    templateUrl: './decedent-records-grid.component.html',
    styleUrls: ['../../../record-viewer-styles.scss', '../search-records.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [FormsModule, ReactiveFormsModule, MatFormField, MatLabel, MatInput, MatHint, MatSelect, MatOption, MatDateRangeInput, MatStartDate, MatEndDate, MatDatepickerToggle, MatSuffix, MatDateRangePicker, MatButton, MatProgressSpinner, MatTable, MatColumnDef, MatHeaderCellDef, MatHeaderCell, MatCellDef, MatCell, MatTooltip, MatHeaderRowDef, MatHeaderRow, MatRowDef, MatRow, MatNoDataRow, MatPaginator, TitleCasePipe, DatePipe]
})
export class DecedentRecordsGridComponent implements OnInit {

  dataSource = new MatTableDataSource<any>();
  displayedColumns: string[] = ['lastName', 'gender', 'tod', 'mannerOfDeath', 'caseNumber'];
  isLoading = signal(false);
  datePipe: DatePipe;
  mannerOfDeathList: {code: number, display: string}[] = [];


  pageSize = 10;
  currentPage = 0;

  readonly genderOptions = [
    {value: 'male', label: 'Male'},
    {value: 'female', label: 'Female'},
    {value: 'unknown', label: 'Unknown'}
  ] as const;

  readonly nameStatusList = [
    {value: 'all', label: 'All'},
    {value: 'hasName', label: 'Has Name'},
    {value: 'missingName', label: 'Missing Name'}
  ] as const;

  @Output() serverErrorEventEmitter = new EventEmitter();
  totalDataSize = signal(0);
  readonly pageSizes = [5, 10, 20];

  @ViewChild(MatPaginator) paginator!: MatPaginator;

  readonly searchFilterForm = new FormGroup({
    name: new FormControl<string>(''),
    gender: new FormControl<Gender | null>(null),
    deathDate: this.fb.group({
      start: [null],
      end: [null]
    }),
    mannerOfDeath: new FormControl<string>(''),
    nameStatus: new FormControl(this.nameStatusList[0].value),
  });

  constructor(
    private fb: FormBuilder,
    private decedentService: DecedentService,
    private router: Router,
    @Inject('config') public config: ModuleHeaderConfig,
    @Inject('appConfig') public appConfig: AppConfiguration,
    @Inject('fhirProfiles') public fhirProfiles: FHIRProfileConstants,
    private appConstants: AppConstants,
  ) {
    this.mannerOfDeathList = this.appConstants.MANNER_OF_DEATH_LIST;
    this.searchFilterForm.controls.name.valueChanges.subscribe( value => {
      if (value.length > 0){
        this.searchFilterForm.controls.nameStatus.setValue(this.nameStatusList[0].value);
      }
    });
    this.searchFilterForm.controls.nameStatus.valueChanges.subscribe( value => {
      if (value && value !== 'all'){
        this.searchFilterForm.controls.name.setValue('');
      }
    });
  }

  private get searchParams(): GridSearchParams {
    const params: GridSearchParams = {};

    // Add gender if selected
    const gender = this.searchFilterForm.controls.gender.value;
    if (gender) {
      params.gender = gender;
    }

    // Add death date range
    const deathDate = this.deathDateRange;
    if (deathDate) {
      params.deathDate = deathDate;
    }

    // Add death date range
    const name = this.searchFilterForm.controls.name.value;
    if (name) {
      params.name = name;
    }

    const nameStatus = this.searchFilterForm.controls.nameStatus.value;
    params.nameStatus = nameStatus;

    const mannerOfDeath = this.searchFilterForm.controls.mannerOfDeath.value;
    if (mannerOfDeath) {
      params.mannerOfDeath = mannerOfDeath;
    }


    return params;
  }

  private get deathDateRange(): DeathDateRange | null {
    const startValue = this.searchFilterForm.controls.deathDate.controls.start.value;
    const endValue = this.searchFilterForm.controls.deathDate.controls.end.value;

    if (!startValue && !endValue) {
      return null;
    }

    return {
      ...(startValue && {start: this.datePipe.transform(startValue, 'yyyy-MM-dd')!}),
      ...(endValue && {end: this.datePipe.transform(endValue, 'yyyy-MM-dd')!})
    };
  }

  onSearch() {
    let searchParams: GridSearchParams = this.searchParams;
    if (searchParams) {
      this.decedentService.setSearchResultsBundleId(null);
    }
    this.currentPage = 0;
    this.paginator.pageIndex = this.currentPage;
    this.getDecedentRecords(this.currentPage, this.pageSize, searchParams)
  }

  getDecedentRecords(pageNumber: number, pageSize: number, searchParams?: GridSearchParams) {
   this.isLoading.set(true)

    this.decedentService.getDecedentRecordsAsGridDTOs(pageNumber, pageSize, searchParams)
      .subscribe({
        next: (result) => {
          this.totalDataSize.set(result.totalCount);
          this.dataSource.data = result.dtos;
          this.setDataSourceFilters();
          this.isLoading.set(false)
        },
        error: (error) => {
          this.isLoading.set(false)
          console.error('Error loading decedent records:', error);
          this.serverErrorEventEmitter.emit();
        },
      });
  }

  ngOnInit(): void {
    this.decedentService.setSearchResultsBundleId(null);
    this.getDecedentRecords(this.currentPage, this.pageSize);
  }

  onCaseSelected(row: any) {
    this.router.navigate([`${this.appConfig.modules['recordViewer'].route}/mdi/`, row.decedentId]).then(()=>{console.log("Navigation completed")});
  }

  private setDataSourceFilters() {
    this.datePipe = new DatePipe('en');
    const defaultPredicate = this.dataSource.filterPredicate;
    this.dataSource.filterPredicate = (data, filter) => {
      const formatted = this.datePipe.transform(data.tod, 'MM/dd/yyyy');
      return formatted.indexOf(filter) >= 0 || defaultPredicate(data, filter);
    }
  }

  onPageChanged(event: PageEvent): void {
    if (event.pageSize !== this.pageSize) {
      this.decedentService.setSearchResultsBundleId(null);
    }
    this.pageSize = event.pageSize;
    this.currentPage = event.pageIndex;
    let searchParams: GridSearchParams = this.searchParams;
    this.getDecedentRecords(this.currentPage, this.pageSize, searchParams);
  }

}
