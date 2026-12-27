import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * InsetText — indented text to distinguish it from surrounding content
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `inset-text` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-inset-text",
    standalone: true,
    template: `<div class="inset-text {{ className() }}" [attr.role]="role() || null" [attr.aria-label]="label() || null"><ng-content /></div>`,
    // A role written on the element is an input, not the host's own role, which would say it twice.
    host: { "[attr.role]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InsetText {
    readonly label = input<string>("");
    readonly className = input<string>("");
    /** ARIA role: "note" by default; another role replaces it, and null removes it where the text is not a note. */
    readonly role = input<string | null>("note");
}
