import { NgTemplateOutlet } from "@angular/common";
import { ChangeDetectionStrategy, Component, input, output } from "@angular/core";
import { ownAttributes } from "./own-attributes";
import { nextSortDirection, type SortDirection } from "./table-sort";

/**
 * CalendarTableTH — a calendar table interactive grid header cell for managing dates, days, etc. <th>
 *
 * Headless Angular component. Attribute selector on the native `<th>` —
 * the consumer writes `<th lily-calendar-table-th>`, so the host element IS the
 * `<th>` with no wrapper custom element between it and its parent (a
 * wrapper broke required parent-child content-model relationships for
 * assistive technology — see spec/index.md §11.8, Angular Material's own
 * idiom for list/table sub-elements). Renders the kebab-case class hook
 * `calendar-table-th` plus the consumer-provided `className` on the host. Ships
 * zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "th[lily-calendar-table-th]",
    standalone: true,
    imports: [NgTemplateOutlet],
    template: `
        @if (sortable()) {
            <button type="button" class="calendar-table-th-sort-button" (click)="sortChange.emit(next())">
                <ng-container [ngTemplateOutlet]="content" />
            </button>
        } @else {
            <ng-container [ngTemplateOutlet]="content" />
        }
        <ng-template #content><ng-content /></ng-template>
    `,
    host: {
        "[class]": '"calendar-table-th " + className()',
        "[attr.scope]": "scope() || null",
        "[attr.colspan]": "colspan() || null",
        "[attr.rowspan]": "rowspan() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CalendarTableTH {
    readonly scope = input<string>("");
    readonly className = input<string>("");
    /** Columns this cell spans. */
    readonly colspan = input<number | undefined>(undefined);
    /** Rows this cell spans. */
    readonly rowspan = input<number | undefined>(undefined);
    /** How the column is sorted now; sets `aria-sort`. */
    readonly sort = input<SortDirection | undefined>(undefined);
    /** Place in a multi-column sort, 1 first; sets `data-sort-order`. */
    readonly sortOrder = input<number | undefined>(undefined);
    /** Makes the header a button. */
    readonly sortable = input<boolean>(false);
    /** The direction a press asks for: reorder your rows and pass it back as `sort`. */
    readonly sortChange = output<SortDirection>();

    constructor() {
        ownAttributes(() => ({
            "aria-sort": this.sort() ?? (this.sortable() ? "none" : undefined),
            "data-sort-order": this.sortOrder(),
        }));
    }

    protected next(): SortDirection {
        return nextSortDirection(this.sort());
    }
}
