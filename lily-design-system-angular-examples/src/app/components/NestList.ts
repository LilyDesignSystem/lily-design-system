import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * NestList — One level of a NestNav.
 *
 * Attribute selector on the native `<ol>` (`<ol lily-nest-list>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "ol[lily-nest-list]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        "[class]": '"nest-list " + className()',
        "[attr.aria-label]": "label() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestList {
    readonly className = input<string>("");
    /** Accessible name of this level. */
    readonly label = input<string>("");
}
