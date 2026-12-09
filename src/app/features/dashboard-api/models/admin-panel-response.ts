export interface AdminPanelStatus {
  colId: string;
  value: string;
  attachment?: string | null;
}

export interface AdminPanelRow {
  name: string;
  email: string;
  userId: string;
  registrationId: string;
  statuses: AdminPanelStatus[];
}

export interface AdminPanelEvent {
  id: string;
  title: string;
  cols: Record<string, string>;
  rows: AdminPanelRow[];
}
