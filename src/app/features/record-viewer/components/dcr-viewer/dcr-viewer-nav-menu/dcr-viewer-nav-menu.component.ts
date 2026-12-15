import {Component, output} from '@angular/core';
import {RecordViewerNavigationItem} from '../../../models/record-viewer-navigation';
import {RecordViewerSectionNavigationComponent} from '../../shared/record-viewer-section-navigation.component';

@Component({
    selector: 'app-dcr-viewer-nav-menu',
    templateUrl: './dcr-viewer-nav-menu.component.html',
    imports: [RecordViewerSectionNavigationComponent]
})
export class DcrViewerNavMenuComponent {
  readonly menuClickEvent = output<string>();

  readonly navigationItems: readonly RecordViewerNavigationItem[] = [
    {id: 'demographics', label: 'Demographics', icon: 'person'},
    {id: 'deathInvestigation', label: 'Death Investigation', icon: 'medical_services'},
    {id: 'cremationClearance', label: 'Cremation Clearance Info', svgIcon: 'clinical_notes'}
  ];

  onItemClick(id: string) {
    this.menuClickEvent.emit(id);
  }
}
