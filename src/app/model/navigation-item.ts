/** Describes one route exposed by a navigation section. */
export interface NavigationItem {
  readonly name: string;
  readonly display: string;
  readonly route: string;
  readonly icon: string;
  readonly loginRequired?: boolean;
  readonly requiredRole?: string;
}
