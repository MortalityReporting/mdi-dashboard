/** A workflow section exposed by a record-viewer navigation menu. */
export interface RecordViewerNavigationItem {
  readonly id: string;
  readonly label: string;
  readonly icon?: string;
  readonly svgIcon?: string;
}
