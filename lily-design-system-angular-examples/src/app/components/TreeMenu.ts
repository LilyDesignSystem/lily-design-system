import { ChangeDetectionStrategy, Component, input, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * TreeMenu — a hierarchical tree menu with expandable branches
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `tree-menu` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-tree-menu",
    standalone: true,
    template: `<ul
    class="tree-menu {{ className() }}"
    role="tree"
    tabindex="-1"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    (keydown)="onKeydown($event)"
  ><ng-content /></ul>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeMenu implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    /** ArrowDown / ArrowUp move between the projected [role="treeitem"] items, wrapping; Home / End jump. */
    protected onKeydown(event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
        const root = event.currentTarget as HTMLElement;
        const items = Array.from(root.querySelectorAll<HTMLElement>('[role="treeitem"]'));
        if (items.length === 0) return;
        const current = items.indexOf(
            (event.target as Element).closest('[role="treeitem"]') as HTMLElement,
        );
        const last = items.length - 1;
        let next: number;
        if (event.key === "Home") next = 0;
        else if (event.key === "End") next = last;
        else if (event.key === "ArrowDown") next = current >= last ? 0 : current + 1;
        else next = current <= 0 ? last : current - 1;
        event.preventDefault();
        items[next].focus();
    }

    ngOnInit(): void {
        warnMissingName("TreeMenu", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
