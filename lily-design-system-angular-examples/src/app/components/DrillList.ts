import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * DrillList — One level of a DrillNav.
 *
 * Attribute selector on the native `<ol>` (`<ol lily-drill-list>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "ol[lily-drill-list]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        "[class]": '"drill-list " + className()',
        "[attr.aria-label]": "label() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrillList {
    readonly className = input<string>("");
    /** Accessible name of this level. */
    readonly label = input<string>("");
}
