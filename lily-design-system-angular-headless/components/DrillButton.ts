import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * DrillButton — Opens the DrillList in its row; DrillNav sets aria-expanded and aria-controls.
 *
 * Attribute selector on the native `<button>` (`<button lily-drill-button>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "button[lily-drill-button]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        type: "button",
        "[class]": '"drill-button " + className()',
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrillButton {
    readonly className = input<string>("");
}
