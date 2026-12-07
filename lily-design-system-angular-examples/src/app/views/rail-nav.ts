import {
    ChangeDetectionStrategy,
    Component,
    ViewEncapsulation,
    computed,
    signal,
} from "@angular/core";
import { Button } from "../components/Button";
import { Drawer } from "../components/Drawer";
import { RailLink } from "../components/RailLink";
import { RailNav } from "../components/RailNav";
import { SearchInput } from "../components/SearchInput";
import { Tooltip } from "../components/Tooltip";

// Rail navigation (tasks.md P70-T2): one destination list shown as an expanded sidebar, folded to icons, and on a narrow
// screen inside a Drawer. The application keeps the data, the breakpoint, the search and the open state; the rail keeps
// each link's name, revealed label and focus. e2e/rail-nav.spec.ts checks it in real browsers. The links carry the page's
// path: with <base href="/">, a bare "#id" would lead to the home page.

type Destination = {
    href: string;
    label: string;
    icon?: string;
    initials?: string;
    current?: boolean;
};

// To add a destination, add one entry: it appears in all three layouts.
const destinations: Destination[] = [
    {
        href: "#roadmaps",
        label: "Roadmaps",
        icon: "M2 4l4-2 4 2 4-2v10l-4 2-4-2-4 2z",
        current: true,
    },
    { href: "#releases", label: "Releases", icon: "M8 2v8M5 7l3 3 3-3M3 13h10" },
    { href: "#feedback", label: "Feedback", icon: "M2 3h12v8H7l-3 3v-3H2z" },
    { href: "#team-settings", label: "Team settings", initials: "TS" },
];

@Component({
    selector: "lily-rail-nav-page",
    standalone: true,
    imports: [Button, Drawer, RailLink, RailNav, SearchInput, Tooltip],
    template: `
    <ng-template #drawing let-path>
      <svg viewBox="0 0 16 16" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor" stroke-width="1.6"
        stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path [attr.d]="path" /></svg>
    </ng-template>

    <article class="page-wrapper">
      <h1>Rail navigation</h1>
      <p>One list of destinations. On a wide screen it is a sidebar that folds to icons; folded, an icon shows its label on
        hover or keyboard focus. On a narrow screen the same list opens in a drawer.</p>

      <div class="rail-demo-menu">
        <lily-button (click)="drawerOpen.set(true)">Menu</lily-button>
      </div>

      <div class="rail-demo">
        <div class="rail-demo-sidebar">
          <lily-rail-nav label="Product" expandLabel="Expand navigation" collapseLabel="Collapse navigation"
            [(expanded)]="expanded">
            @if (expanded()) {
              <label class="label" for="sidebar-search">Search destinations</label>
              <lily-search-input id="sidebar-search" label="Search destinations" [(value)]="query" />
            } @else {
              <!-- A native button with the icon-button hook: the folded search needs an id on the button itself. -->
              <button type="button" class="icon-button" id="sidebar-search-button" aria-label="Search destinations"
                (click)="search()">
                <svg viewBox="0 0 16 16" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor"
                  stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM11 11l3 3" />
                </svg>
              </button>
              <!-- The button is already named; the tooltip is for sighted users only. -->
              <lily-tooltip label="Search destinations" triggerId="sidebar-search-button" aria-hidden="true" />
            }
            <!-- Folded, there is no field to read the filter from, so every destination shows. -->
            <ul>
              @for (d of expanded() ? matching() : all; track d.href) {
                <li>
                  <lily-rail-link [href]="'/rail-nav' + d.href" [label]="d.label" [initials]="d.initials ?? ''" [current]="!!d.current"
                    (click)="follow($event)">
                    @if (d.icon) {
                      <svg icon viewBox="0 0 16 16" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor"
                        stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path [attr.d]="d.icon" />
                      </svg>
                    }
                  </lily-rail-link>
                </li>
              }
            </ul>
          </lily-rail-nav>
        </div>

        <div class="rail-demo-content">
          @for (d of all; track d.href) {
            <section [id]="d.href.slice(1)">
              <h2>{{ d.label }}</h2>
              <p>The {{ d.label.toLocaleLowerCase() }} page would be here.</p>
            </section>
          }
        </div>
      </div>

      <lily-drawer label="Menu" [(open)]="drawerOpen">
        <lily-button (click)="drawerOpen.set(false)">Close</lily-button>
        <lily-rail-nav label="Product" [collapsible]="false">
          <label class="label" for="drawer-search">Search destinations</label>
          <lily-search-input id="drawer-search" label="Search destinations" [(value)]="query" />
          <ul>
            @for (d of matching(); track d.href) {
              <li>
                <lily-rail-link [href]="'/rail-nav' + d.href" [label]="d.label" [initials]="d.initials ?? ''" [current]="!!d.current"
                  (click)="follow($event)">
                  @if (d.icon) {
                    <svg icon viewBox="0 0 16 16" width="1.25rem" height="1.25rem" fill="none" stroke="currentColor"
                      stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path [attr.d]="d.icon" />
                    </svg>
                  }
                </lily-rail-link>
              </li>
            }
          </ul>
        </lily-rail-nav>
      </lily-drawer>
    </article>
  `,
    styles: `
    /* The breakpoint is the application's. Narrow first: a menu button, no sidebar. */
    .rail-demo-sidebar { display: none; }
    .rail-demo-content { min-inline-size: 0; }
    @media (min-width: 48rem) {
      .rail-demo-menu { display: none; }
      .rail-demo { display: flex; align-items: flex-start; gap: 1.5rem; }
      .rail-demo-sidebar { display: block; flex: 0 0 auto; }
    }
  `,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class RailNavPage {
    protected readonly all = destinations;
    protected readonly expanded = signal(true);
    protected readonly drawerOpen = signal(false);
    protected readonly query = signal("");
    protected readonly matching = computed(() =>
        destinations.filter((d) =>
            d.label.toLocaleLowerCase().includes(this.query().toLocaleLowerCase()),
        ),
    );

    // One action: expand the rail, then put the caret in the field it now shows.
    protected search(): void {
        this.expanded.set(true);
        requestAnimationFrame(() => document.getElementById("sidebar-search")?.focus());
    }

    protected follow(event: MouseEvent): void {
        // A link opened in a new tab or window leaves the drawer as it is.
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) this.drawerOpen.set(false);
    }
}
