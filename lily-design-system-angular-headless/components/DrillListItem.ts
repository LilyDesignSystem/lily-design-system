import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * DrillListItem — One row of a DrillList: a link, a DrillBackButton, or a DrillButton and the DrillList it opens.
 *
 * Attribute selector on the native `<li>` (`<li lily-drill-list-item>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "li[lily-drill-list-item]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        "[class]": '"drill-list-item " + className()',
        "[attr.data-value]": "value() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrillListItem {
    readonly className = input<string>("");
    /** The row's name in the path; a name is generated without one. */
    readonly value = input<string>("");
}
