import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * ValidationList — a live-feedback list of input validation rules with pending, passed, and failed states
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `validation-list` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-validation-list",
    standalone: true,
    template: `<ul class="validation-list {{ className() }}" [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'" [attr.aria-label]="label() || null"><ng-content /></ul>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ValidationList {
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    readonly live = input<"assertive" | "polite" | "off">("polite");
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);
    readonly label = input<string>("");
    readonly className = input<string>("");
}
