import {Component, ChangeDetectionStrategy, computed, inject, signal} from '@angular/core';
import {MatIcon} from "@angular/material/icon";
import {MatDivider} from "@angular/material/divider";
import {NavigationEnd, Router} from "@angular/router";
import {filter, map} from "rxjs/operators";
import {AuthService} from "@auth0/auth0-angular";
import {AppConstants} from "../../providers/app-constants";
import {ConfigService} from "../../config/config.service";
import {toSignal} from "@angular/core/rxjs-interop";
import {NavigationItem} from "../../model/navigation-item";
import {NavigationSection} from "../../model/navigation-section";

@Component({
  selector: 'app-nav-menu',
  imports: [
    MatIcon,
    MatDivider,
  ],
  templateUrl: './nav-menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './nav-menu.component.scss'
})
export class NavMenuComponent {
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly configService = inject(ConfigService);
  private readonly appConstants = inject(AppConstants);
  // Claims are reactive so role-dependent items appear when authentication state changes.
  private readonly tokenClaims = toSignal(this.authService.idTokenClaims$, { initialValue: null });

  readonly isExpanded = signal(true);
  readonly currentRoute = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => this.getRouteSegment(event.urlAfterRedirects))
    ),
    { initialValue: this.getRouteSegment(this.router.url) }
  );

  // Immutable source configuration. Access filtering is derived below without mutating this list.
  private readonly navigationSections: readonly NavigationSection[] = [
    {
      id: 'home',
      items: [
        { name: 'home', display: 'Home', route: '', icon: 'home' },
      ],
    },
    {
      id: 'mdi-records',
      title: 'MDI Records',
      items: [
        { name: 'record-viewer', display: 'Viewer', route: 'record-viewer', icon: 'record-viewer' },
        { name: 'record-import', display: 'Import', route: 'record-import', icon: 'record-import' },
        { name: 'record-comparison', display: 'Comparison', route: 'record-comparison', icon: 'record-comparison' },
        { name: 'fhir-validator', display: 'Validator', route: 'fhir-validator', icon: 'fhir-validator' },
      ],
    },
    {
      id: 'workflow-simulator',
      items: [
        { name: 'workflow-simulator', display: 'Workflow Simulator', route: 'workflow-simulator', icon: 'workflow-simulator' },
      ],
    },
    {
      id: 'testing-events',
      title: 'Testing Events',
      requiresDashboardApi: true,
      items: [
        { name: 'my-events', display: 'My Events', route: 'my-events', icon: 'my_event' },
        { name: 'event-registration', display: 'Event Registration', route: 'event-registration', icon: 'event_register', loginRequired: true },
        { name: 'admin-panel', display: 'Admin Panel', route: 'admin-panel', icon: 'admin_panel', loginRequired: true, requiredRole: this.appConstants.USER_ROLES.ADMIN },
      ],
    },
  ];

  // Compute the menu from configuration and current authentication state.
  readonly visibleNavigationSections = computed(() => {
    const dashboardApiEnabled = this.configService.config()?.enableDashboardApiServices ?? false;
    const claims = this.tokenClaims();

    return this.navigationSections
      .filter(section => !section.requiresDashboardApi || dashboardApiEnabled)
      .map(section => ({
        ...section,
        items: section.items.filter(item => this.isItemVisible(item, claims, dashboardApiEnabled)),
      }))
      .filter(section => section.items.length > 0);
  });

  private isItemVisible(item: NavigationItem, claims: unknown, dashboardApiEnabled: boolean): boolean {
    if (!item.loginRequired) {
      return true;
    }

    if (!dashboardApiEnabled || !claims || typeof claims !== 'object') {
      return false;
    }

    if (!item.requiredRole) {
      return true;
    }

    return Boolean((claims as Record<string, unknown>)[`urn:raven/${item.requiredRole}`]);
  }

  private getRouteSegment(url: string): string {
    return url.replace(/^\/+/, '').split(/[/?#]/)[0] ?? '';
  }

  onPathSelected(path: string){
    this.router.navigate([path]);
  }

}
