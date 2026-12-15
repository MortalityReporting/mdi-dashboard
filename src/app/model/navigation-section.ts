import {NavigationItem} from './navigation-item';

/** Groups related navigation items; visual separators are handled by the template. */
export interface NavigationSection {
  readonly id: string;
  readonly title?: string;
  readonly requiresDashboardApi?: boolean;
  readonly items: readonly NavigationItem[];
}
