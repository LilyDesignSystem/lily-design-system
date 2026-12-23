import { attachFileTree } from "./file-tree-keys";
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    afterNextRender,
    inject,
    input,
    viewChild,
    OnInit,
} from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * FileTree component
 *
 * A headless hierarchical tree (folders and files) following the WAI-ARIA APG
 * tree pattern. The consumer supplies <li role="treeitem"> descendants, with a
 * nested <ul role="group"> inside each folder item and aria-expanded on folders.
 * The root owns the keyboard and a ROVING TABINDEX: exactly one visible item has
 * tabindex="0", all others -1. Opening/closing is done by toggling aria-expanded;
 * hiding a closed folder's group is consumer CSS.
 *
 * Props:
 *   className — input<string>, optional. CSS class name, added after the base class hook on the root.
 *   label — string, required. Accessible name via aria-label.
 *   children — content. The tree items.
 *   (no rest props) — Angular has no spread; attributes set on <lily-x> land on the host element, not the root.
 *
 * Keyboard (focus on a treeitem):
 *   - ArrowDown / ArrowUp: next / previous visible item (clamped, no wrap)
 *   - ArrowRight: closed folder opens; open folder moves to first child
 *   - ArrowLeft: open folder closes; otherwise moves to the parent folder
 *   - Home / End: first / last visible item
 *   - * : expand all sibling folders at the focused level
 *   - Printable characters: typeahead on the item's own text
 *   - Enter / Space: activate (clicks the item)
 *
 * Accessibility:
 *   - role="tree" on the root; consumer supplies treeitem/group roles and aria-selected
 *
 * Claude rules:
 *   - Headless: no CSS; state is aria-expanded only; no events beyond native click
 */
@Component({
    selector: "lily-file-tree",
    standalone: true,
    template: `<ul
    #tree
    class="file-tree {{ className() }}"
    role="tree"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
  ><ng-content /></ul>`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileTree implements OnInit {
    /** Accessible label, applied to aria-label. */
    readonly label = input.required<string>();
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    readonly className = input<string>("");

    private readonly tree = viewChild.required<ElementRef<HTMLElement>>("tree");
    constructor() {
        const destroy = inject(DestroyRef);
        afterNextRender(() => destroy.onDestroy(attachFileTree(this.tree().nativeElement)));
    }

    ngOnInit(): void {
        warnMissingName("FileTree", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
