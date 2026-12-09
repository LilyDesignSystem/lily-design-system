import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    input,
    OnInit,
} from "@angular/core";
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
    template: `<ol class="sortable-list {{ className() }}" [attr.aria-label]="label() || null"><ng-content /></ol>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SortableList implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    /** The list's name. */
    readonly label = input<string>("");
    readonly className = input<string>("");

    ngOnInit(): void {
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "SortableList",
            this.label(),
            host.getAttribute("aria-label"),
            host.getAttribute("aria-labelledby"),
        );
    }
}
