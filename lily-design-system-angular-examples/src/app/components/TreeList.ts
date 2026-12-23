import { ChangeDetectionStrategy, Component, input } from "@angular/core";
import { treeListKey } from "./tree-list-keys";

/**
 * TreeList — a hierarchical list with nested expandable items
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `tree-list` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-tree-list",
    standalone: true,
    template: `<ol
    class="tree-list {{ className() }}"
    role="tree"
    [attr.aria-label]="label() || null"
    (keydown)="onKeydown($event)"
  ><ng-content /></ol>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TreeList {
    readonly label = input<string>("");
    readonly className = input<string>("");

    /** Focus moves over the `role="treeitem"` descendants (up/down, wrapping; Home/End). */
    protected onKeydown(event: KeyboardEvent): void {
        treeListKey(event, event.currentTarget as HTMLElement);
    }
}
