import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * NestBackButton — Goes one level up. Hidden in the top level.
 *
 * Attribute selector on the native `<button>` (`<button lily-nest-back-button>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "button[lily-nest-back-button]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        type: "button",
        "[class]": '"nest-back-button " + className()',
        "[attr.aria-label]": "label() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestBackButton {
    readonly className = input<string>("");
    /** Accessible name, when the visible words do not say where it goes. */
    readonly label = input<string>("");
}
