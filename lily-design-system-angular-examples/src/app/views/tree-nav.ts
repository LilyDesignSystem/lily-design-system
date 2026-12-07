import { NgTemplateOutlet } from "@angular/common";
import {
    ChangeDetectionStrategy,
    Component,
    ViewEncapsulation,
    computed,
    signal,
} from "@angular/core";
import { TreeList } from "../components/TreeList";
import { TreeListItem } from "../components/TreeListItem";
import { TreeNav } from "../components/TreeNav";

// Tree navigation (tasks.md P70-T2): a handbook's sections as a WAI-ARIA tree inside a navigation landmark. One Tab stop,
// the current page; arrows move, open and close; Enter or Space follows the item's link; type a letter to jump.
// e2e/tree-nav.spec.ts checks it in a real browser. The links carry the page's path: with <base href="/">, a bare
// "#id" would lead to the home page.

type Page = { id: string; label: string; children?: Page[] };

// To add a page, add one entry; a page with children is a branch.
const pages: Page[] = [
    {
        id: "getting-started",
        label: "Getting started",
        children: [
            { id: "registering", label: "Registering" },
            { id: "first-appointment", label: "Your first appointment" },
        ],
    },
    {
        id: "clinics",
        label: "Clinics",
        children: [
            {
                id: "physiotherapy",
                label: "Physiotherapy",
                children: [
                    { id: "referrals", label: "Referrals" },
                    { id: "exercises", label: "Exercises at home" },
                ],
            },
            { id: "dietetics", label: "Dietetics" },
        ],
    },
    { id: "accessibility", label: "Accessibility" },
    { id: "contact-us", label: "Contact us" },
];

function find(list: Page[], id: string, trail: Page[] = []): Page[] | undefined {
    for (const p of list) {
        if (p.id === id) return [...trail, p];
        const found = p.children && find(p.children, id, [...trail, p]);
        if (found) return found;
    }
    return undefined;
}

@Component({
    selector: "lily-tree-nav-page",
    standalone: true,
    imports: [NgTemplateOutlet, TreeList, TreeListItem, TreeNav],
    template: `
    <!-- Each item is named by its own link (aria-labelledby), not by the pages nested inside it. The links are native
         <a class="tree-link"> rather than lily-tree-link, which takes no id, tabindex or aria-current for its link. -->
    <ng-template #branch let-list>
      @for (p of list; track p.id) {
        <!-- Its keys are the tree's: Enter and Space click it (lily-tree-list), the arrows open and close it. -->
        <!-- eslint-disable-next-line @angular-eslint/template/click-events-have-key-events -->
        <li lily-tree-list-item
          [attr.aria-labelledby]="'tree-nav-demo-' + p.id"
          [expanded]="p.children ? (open()[p.id] ?? false) : undefined"
          (expandedChange)="set(p.id, !!$event)"
          [attr.tabindex]="p.id === current() ? 0 : -1"
          (click)="follow($event)">
          @if (p.children) {
            <!-- A pointer affordance only: the keyboard opens a branch with the arrows, and aria-expanded says it. -->
            <span class="tree-nav-demo-toggle" aria-hidden="true" (click)="$event.stopPropagation(); set(p.id, !open()[p.id])">
              <svg viewBox="0 0 16 16" width="1rem" height="1rem" fill="none" stroke="currentColor" stroke-width="1.6"
                stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5" /></svg>
            </span>
          }
          <!-- The item is the Tab stop, so its link is reached through the item, not by Tab. -->
          <a class="tree-link" [id]="'tree-nav-demo-' + p.id" [href]="'/tree-nav#' + p.id" tabindex="-1"
            [attr.aria-current]="p.id === current() ? 'page' : null" (click)="current.set(p.id)">{{ p.label }}</a>
          @if (p.children) {
            <ol class="tree-list" role="group" [hidden]="!open()[p.id]">
              <ng-container *ngTemplateOutlet="branch; context: { $implicit: p.children }" />
            </ol>
          }
        </li>
      }
    </ng-template>

    <article class="page-wrapper">
      <h1>Tree navigation</h1>
      <p>A handbook's pages as a tree. Tab reaches the current page; the up and down arrows move between the pages shown,
        right opens a section and left closes it, and Enter follows the link.</p>
      <div class="tree-nav-demo">
        <lily-tree-nav label="Handbook">
          <lily-tree-list label="Handbook pages">
            <ng-container *ngTemplateOutlet="branch; context: { $implicit: pages }" />
          </lily-tree-list>
        </lily-tree-nav>
        <section class="tree-nav-demo-content" aria-labelledby="tree-nav-demo-heading">
          <h2 id="tree-nav-demo-heading">{{ trail().at(-1)?.label }}</h2>
          <p>In: {{ trailText() }}</p>
          <p>The page would be here.</p>
        </section>
      </div>
    </article>
  `,
    styles: `
    /* The breakpoint is the application's. Narrow first: the tree above the page. */
    .tree-nav-demo { display: grid; gap: 1.5rem; }
    @media (min-width: 48rem) {
      .tree-nav-demo { grid-template-columns: minmax(12rem, 18rem) minmax(0, 1fr); align-items: start; }
    }
    .tree-nav-demo [role="treeitem"] { display: block; padding-block: 0.25rem; }
    /* Leaves line up with branch labels, past the toggle's width. */
    .tree-nav-demo [role="treeitem"]:not([aria-expanded]) > .tree-link { margin-inline-start: 1.5rem; }
    .tree-nav-demo .tree-link { display: inline-block; min-block-size: 1.5rem; }
    .tree-nav-demo .tree-link[aria-current="page"] { font-weight: bold; }
    .tree-nav-demo-toggle {
      display: inline-flex; inline-size: 1.5rem; block-size: 1.5rem;
      align-items: center; justify-content: center; cursor: pointer;
    }
    .tree-nav-demo-toggle svg { transition: rotate 0.15s; }
    .tree-nav-demo [aria-expanded="true"] > .tree-nav-demo-toggle svg { rotate: 90deg; }
    .tree-nav-demo :dir(rtl) .tree-nav-demo-toggle svg { scale: -1 1; }
    @media (prefers-reduced-motion: reduce) { .tree-nav-demo-toggle svg { transition: none; } }
  `,
    encapsulation: ViewEncapsulation.None,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class TreeNavPage {
    protected readonly pages = pages;
    protected readonly current = signal("first-appointment");
    // The branches on the way to the current page start open; the rest start closed.
    protected readonly open = signal<Record<string, boolean>>(
        Object.fromEntries((find(pages, "first-appointment") ?? []).map((p) => [p.id, true])),
    );
    protected readonly trail = computed(() => find(pages, this.current()) ?? []);
    protected readonly trailText = computed(() =>
        this.trail()
            .map((p) => p.label)
            .join(" › "),
    );

    protected set(id: string, value: boolean): void {
        this.open.update((o) => ({ ...o, [id]: value }));
    }

    // Enter or Space on an item clicks it (TreeList); a click on the item itself follows its own link.
    protected follow(event: MouseEvent): void {
        const item = event.currentTarget as HTMLElement;
        if (event.target === item) item.querySelector<HTMLElement>(":scope > .tree-link")?.click();
    }
}
