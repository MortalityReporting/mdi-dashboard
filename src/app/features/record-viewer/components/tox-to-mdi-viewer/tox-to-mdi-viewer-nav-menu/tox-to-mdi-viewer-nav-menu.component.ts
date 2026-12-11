import {Component, output} from '@angular/core';
import {RecordViewerNavigationItem} from '../../../models/record-viewer-navigation';
import {RecordViewerSectionNavigationComponent} from '../../shared/record-viewer-section-navigation.component';

@Component({
    selector: 'record-viewer-tox-to-mdi-viewer-nav-menu',
    templateUrl: './tox-to-mdi-viewer-nav-menu.component.html',
    imports: [RecordViewerSectionNavigationComponent]
})
export class ToxToMdiViewerNavMenuComponent {
  readonly menuClickEvent = output<string>();

  readonly navigationItems: readonly RecordViewerNavigationItem[] = [
    {id: 'mdiCaseNumber', label: 'MDI Case Number', icon: 'info'},
    {id: 'demographics', label: 'Demographics', icon: 'person'},
    {id: 'performers', label: 'Performers', icon: 'medical_services'},
    {id: 'specimens', label: 'Specimens', svgIcon: 'labs'},
    {id: 'results', label: 'Test Results', svgIcon: 'lab_panel'},
    {id: 'conclusion', label: 'Conclusion', svgIcon: 'clinical_notes'}
  ];

  onItemClick(id: string) {
    this.menuClickEvent.emit(id);
  }
}
