import {Component, output} from '@angular/core';
import {RecordViewerNavigationItem} from '../../../models/record-viewer-navigation';
import {RecordViewerSectionNavigationComponent} from '../../shared/record-viewer-section-navigation.component';

@Component({
    selector: 'record-viewer-mdi-to-edrs-viewer-nav-menu',
    templateUrl: './mdi-to-edrs-viewer-nav-menu.component.html',
    imports: [RecordViewerSectionNavigationComponent]
})
export class MdiToEdrsViewerNavMenuComponent {
  readonly menuClickEvent = output<string>();

  readonly navigationItems: readonly RecordViewerNavigationItem[] = [
    {id: 'caseAdminInfo', label: 'Case Administration', icon: 'info'},
    {id: 'demographics', label: 'Demographics', icon: 'person'},
    {id: 'circumstances', label: 'Circumstances', icon: 'travel_explore'},
    {id: 'jurisdiction', label: 'Jurisdiction', icon: 'gavel'},
    {id: 'causeAndManner', label: 'Cause/Manner', icon: 'question_mark'},
    {id: 'examAndAutopsy', label: 'Exam and Autopsy', icon: 'description'}
  ];

  onItemClick(id: string) {
    this.menuClickEvent.emit(id);
  }
}
