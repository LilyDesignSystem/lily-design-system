import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { ModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

/**
 * SlideOutDrawer — a drawer that slides out from the side of the page
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `slide-out-drawer` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 *
 * Modal: while `open` it renders a native `<dialog>` opened with `showModal()`, so the page behind it is inert,
 * Tab stays inside, Escape (keydown or the native `cancel`) sets `open` to false, and focus returns to the
 * element that opened it.
 */
@Component({
    selector: "lily-slide-out-drawer",
    standalone: true,
    template: `@if (open()) {
    <dialog
      [lilyModalDialog]="true"
      class="slide-out-drawer {{ className() }}"
      tabindex="-1"
      aria-modal="true"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      (keydown)="onKeydown($event)"
      (cancel)="onCancel($event)"
      (close)="$any($event.currentTarget).open || open.set(false)"
    ><ng-content /></dialog>
  }`,
    imports: [ModalDialog],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SlideOutDrawer implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the panel is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    readonly className = input<string>("");

    protected onKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            this.open.set(false);
        }
    }

    protected onCancel(event: Event): void {
        event.preventDefault();
        this.open.set(false);
    }

    ngOnInit(): void {
        warnMissingName("SlideOutDrawer", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
