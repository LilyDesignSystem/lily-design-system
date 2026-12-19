import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * SortableList — an ordered list the person can reorder with move up and move down buttons, without dragging.
 *
 * An `<ol>` named by `label`, holding `<li lily-sortable-list-item>` children; the consumer owns the order and moves
 * an item on its `moveUp` or `moveDown` output. See components/sortable-list/AGENTS.md.
 */
@Component({
    selector: "lily-sortable-list",
    standalone: true,
    template: `<ol class="sortable-list {{ className() }}" [attr.aria-label]="label() || ariaLabel() || null" [attr.aria-labelledby]="ariaLabelledby() || null"><ng-content /></ol>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortableList implements OnInit {
    /** The list's name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    ngOnInit(): void {
        warnMissingName("SortableList", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
