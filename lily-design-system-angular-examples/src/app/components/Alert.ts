import { ChangeDetectionStrategy, Component, computed, input } from "@angular/core";

/**
 * Alert — a status message for important information or feedback
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `alert` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-alert",
    standalone: true,
    template: `<div
        class="alert {{ className() }}"
        [attr.role]="role()"
        [attr.aria-live]="ariaLive()"
        [attr.aria-atomic]="atomic() ? 'true' : 'false'"
        [attr.data-type]="type()"
        [attr.aria-label]="label() || null"
    >
        @if (heading()) {
            @switch (headingLevel()) {
                @case (1) {<h1 class="alert-heading">{{ heading() }}</h1>}
                @case (2) {<h2 class="alert-heading">{{ heading() }}</h2>}
                @case (3) {<h3 class="alert-heading">{{ heading() }}</h3>}
                @case (4) {<h4 class="alert-heading">{{ heading() }}</h4>}
                @case (5) {<h5 class="alert-heading">{{ heading() }}</h5>}
                @case (6) {<h6 class="alert-heading">{{ heading() }}</h6>}
                @default {<p><strong>{{ heading() }}</strong></p>}
            }
        }
        <ng-content />
        @if (hasActions()) {
            <div class="alert-actions"><ng-content select="[actions]" /></div>
        }
    </div>`,
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Alert {
    readonly label = input<string>("");
    readonly className = input<string>("");
    /** Type of alert, for consumer styling. */
    readonly type = input<string>("info");
    /** Optional heading text. */
    readonly heading = input<string | undefined>(undefined);
    /** Render the heading as <h1>…<h6 class="alert-heading"> (tasks.md P85-T7); without it, <p><strong>. */
    readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6 | undefined>(undefined);
    /** Wrap content marked `actions` in <div class="alert-actions"> after the message (tasks.md P85-T7). */
    readonly hasActions = input<boolean>(false);
    /** ARIA role: "alert" interrupts, "status" waits. */
    readonly role = input<string>("alert");
    /** aria-live value; defaults to follow the role. */
    readonly live = input<string | null | undefined>(undefined);
    /** aria-atomic: true (default) reads the whole region on a change; false reads only what changed. */
    readonly atomic = input<boolean>(true);

    protected readonly ariaLive = computed(
        // null keeps the role and leaves aria-live out, so a modal manager can hide the region (tasks.md P85-T5).
        () =>
            this.live() === null
                ? null
                : (this.live() ?? (this.role() === "alert" ? "assertive" : "polite")),
    );
}
