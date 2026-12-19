import { ChangeDetectionStrategy, Component, input, model, output, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

/**
 * InlineEditForm — a form wrapper for inline editing of content
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `inline-edit-form` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 */
@Component({
    selector: "lily-inline-edit-form",
    standalone: true,
    template: `@if (editing()) {
    <form
      class="inline-edit-form {{ className() }}"
      tabindex="-1"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      (submit)="onSubmit($event)"
      (keydown)="onKeydown($event)"
    ><ng-content /></form>
  }`,
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InlineEditForm implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the form is showing. Two-way bindable; submit and Escape set it to false. */
    readonly editing = model<boolean>(false);
    readonly className = input<string>("");
    /**
     * Whether a submit leaves edit mode (default). With false the form stays open and `editing` is the caller's to
     * change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed
     * (tasks.md P96-T16).
     */
    readonly closeOnSubmit = input<boolean>(true);
    /** Emitted after the form is submitted (the native submit is prevented). */
    readonly submitted = output<SubmitEvent>();
    /** Emitted when Escape cancels editing. */
    readonly cancelled = output<void>();

    protected onSubmit(event: Event): void {
        event.preventDefault();
        if (this.closeOnSubmit()) this.editing.set(false);
        this.submitted.emit(event as SubmitEvent);
    }

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            this.editing.set(false);
            this.cancelled.emit();
        }
    }

    ngOnInit(): void {
        warnMissingName("InlineEditForm", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
