import {inject, Injectable} from '@angular/core';
import {HttpClient, HttpEvent, HttpRequest} from "@angular/common/http";
import {Observable} from "rxjs";
import {ConfigService} from "../../../config/config.service";
import {AttachmentUploadResponse} from "../models/attachment-upload-response";

@Injectable({
  providedIn: 'root'
})
export class DashboardApiInterfaceService {

  private configService = inject(ConfigService);
  private http = inject(HttpClient);

  // GET /admin-panel
  getAdminPanelData(): Observable<any> {
    return this.http.get(`${this.configService.getApiUrl('dashboardApiUrl')}admin-panel`);
  }

  // POST /attachment/upload
  uploadFile(file: File, eventId: string, testId: string): Observable<HttpEvent<AttachmentUploadResponse>> {
    const data = new FormData();
    data.append('file', file, file.name);
    data.append('event_id', eventId);
    data.append('test_id', testId);
    const request = new HttpRequest(
      'POST',
      `${this.configService.getApiUrl('dashboardApiUrl')}attachment/upload`,
      data
    );
    return this.http.request<AttachmentUploadResponse>(request);
  }

  // POST /attachment/download
  downloadAttachment(eventId: string, testId: string, userId: string): Observable<Blob> {
    const data = new FormData()
    data.append('event_id', eventId);
    data.append('test_id', testId);
    data.append('user_id', userId);
    return this.http.post(`${this.configService.getApiUrl('dashboardApiUrl')}attachment/download`, data, {responseType: "blob"});
  }

}
