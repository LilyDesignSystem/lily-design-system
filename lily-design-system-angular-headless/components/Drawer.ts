import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { ModalDialog, popupTakesEscape } from "./Dialog";
import { warnMissingName } from "./dev-warning";

/**
 * Drawer — a panel that slides in from the edge of the screen
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `drawer` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 *
 * Modal: while `open` it renders a native `<dialog>` opened with `showModal()`, so the page behind it is inert,
 * Tab stays inside, Escape (keydown or the native `cancel`) sets `open` to false, and focus returns to the
 * element that opened it.
 */
@Component({
    selector: "lily-drawer",
    standalone: true,
    template: `@if (open()) {
    <dialog
      [lilyModalDialog]="true"
      (backdropClick)="closeOnBackdrop() && open.set(false)"
      class="drawer {{ className() }}"
      tabindex="-1"
      aria-modal="true"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.data-side]="side()"
      (keydown)="onKeydown($event)"
      (cancel)="onCancel($event)"
      (close)="$any($event.currentTarget).open || open.set(false)"
    ><ng-content /></dialog>
  }`,
    imports: [ModalDialog],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Drawer implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the panel is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    /** Edge the panel attaches to; exposed as `data-side`. */
    readonly side = input<"left" | "right" | "top" | "bottom">("left");
    /**
     * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box (tasks.md P85-T16).
     */
    readonly closeOnBackdrop = input<boolean>(false);
    readonly className = input<string>("");

    protected onKeydown(event: KeyboardEvent): void {
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget as Element)
        ) {
            event.preventDefault();
            this.open.set(false);
        }
    }

    protected onCancel(event: Event): void {
        event.preventDefault();
        this.open.set(false);
    }

    ngOnInit(): void {
        warnMissingName("Drawer", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
