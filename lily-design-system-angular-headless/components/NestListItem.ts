import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * NestListItem — One row of a NestList: a link, a NestBackButton, or a NestButton and the NestList it opens.
 *
 * Attribute selector on the native `<li>` (`<li lily-nest-list-item>`), so no wrapper element sits between a list and
 * its rows. Ships zero CSS.
 */
@Component({
    selector: "li[lily-nest-list-item]",
    standalone: true,
    template: `<ng-content />`,
    host: {
        "[class]": '"nest-list-item " + className()',
        "[attr.data-value]": "value() || null",
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NestListItem {
    readonly className = input<string>("");
    /** The row's name in the path; a name is generated without one. */
    readonly value = input<string>("");
}
