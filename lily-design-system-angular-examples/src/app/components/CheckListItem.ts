import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";
import { restoreOnFormReset } from "./form-reset";

let nextId = 0;

/**
 * CheckListItem — one check list item component with a checkbox
 *
 * Headless Angular component. Attribute selector on the native `<li>` —
 * the consumer writes `<li lily-check-list-item>`, so the host element IS the
 * `<li>` with no wrapper custom element between it and its parent (a
 * wrapper broke required parent-child content-model relationships for
 * assistive technology — see spec/index.md §11.8, Angular Material's own
 * idiom for list/table sub-elements). Renders the kebab-case class hook
 * `check-list-item` plus the consumer-provided `className` on the host. Ships
 * zero CSS; the consumer styles via the class hook.
 *
 * `[(checked)]` is two-way, the Svelte `bind:checked` (tasks.md P96-T43, P96-T30). `name` and `value` go on the
 * checkbox, so a ticked item is sent with a form. `description`, when given, is text after the label, outside it, in
 * `.check-list-item-description`, linked to the checkbox with `aria-describedby`, so it is read as a description and
 * not as part of the name.
 *
 *   <li lily-check-list-item [(checked)]="done" name="roadmap" value="rm-102" description="Owned by the heart team">
 *     Cardiac care
 *   </li>
 */
@Component({
    selector: "li[lily-check-list-item]",
    standalone: true,
    template: `<label
            ><input
                type="checkbox"
                [checked]="checked()"
                [disabled]="disabled()"
                [attr.name]="name() ?? null"
                [attr.value]="value() ?? null"
                [attr.aria-describedby]="description() ? descriptionId : null"
                (change)="checked.set($any($event.target).checked)" /><ng-content
        /></label>
        @if (description()) {
            <span
                class="check-list-item-description"
                [attr.id]="descriptionId"
                >{{ description() }}</span
            >
        }`,
    host: {
        "[class]": '"check-list-item " + className()',
    },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckListItem {
    readonly className = input<string>("");
    /** Whether the item is checked. Two-way: `[(checked)]`. */
    readonly checked = model<boolean>(false);
    /** Disables the checkbox. */
    readonly disabled = input<boolean>(false);
    /** The checkbox's form field name. */
    readonly name = input<string | undefined>(undefined);
    /** The checkbox's form value, sent when ticked. */
    readonly value = input<string | undefined>(undefined);
    /** Text after the label, linked to the checkbox as its description. */
    readonly description = input<string | undefined>(undefined);

    protected readonly descriptionId = `check-list-item-description-${++nextId}`;

    constructor() {
        restoreOnFormReset(this.checked);
    }
}
