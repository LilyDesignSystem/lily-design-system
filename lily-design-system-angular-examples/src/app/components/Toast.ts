import { ChangeDetectionStrategy, Component, input } from "@angular/core";

/**
 * Toast — a brief auto-dismissing notification message
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `toast` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-toast",
    standalone: true,
    template: `<div
        class="toast {{ className() }}"
        [attr.role]="urgent() ? 'alert' : 'status'"
        [attr.aria-label]="label() || null"
        [attr.aria-live]="live() === null ? null : (live() ?? (urgent() ? 'assertive' : 'polite'))" [attr.aria-atomic]="atomic() === undefined ? null : atomic() ? 'true' : 'false'"
    >
        <ng-content />
    </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Toast {
    /** aria-live override: "polite", "assertive" or "off"; without it, urgent decides. */
    readonly live = input<"assertive" | "polite" | "off" | null | undefined>(undefined);
    /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
    readonly atomic = input<boolean | undefined>(undefined);
    readonly label = input<string>("");
    readonly className = input<string>("");
    /** Interrupt the user, rather than wait for a pause. */
    readonly urgent = input<boolean>(false);
}
