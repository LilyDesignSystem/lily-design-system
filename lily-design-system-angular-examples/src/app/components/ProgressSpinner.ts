import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * ProgressSpinner — an indeterminate spinning progress indicator
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `progress-spinner` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-progress-spinner",
    standalone: true,
    template: `<div class="progress-spinner {{ className() }}" role="status" [attr.aria-live]="live()" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'" [attr.aria-label]="label() || null"><ng-content /></div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProgressSpinner {
    /** aria-live politeness: "polite" (default), or "assertive" or "off". */
    readonly live = input<"assertive" | "polite" | "off">("polite");
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);
    readonly label = input<string>("");
    readonly className = input<string>("");
}
