import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * NestButton — Opens the NestList in its row; NestNav sets aria-expanded and aria-controls.
 *
 * Attribute selector on the native `<button>` (`<button lily-nest-button>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "button[lily-nest-button]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        type: "button",
        "[class]": '"nest-button " + className()',
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestButton {
    readonly className = input<string>("");
}
