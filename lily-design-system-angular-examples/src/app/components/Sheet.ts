import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    inject,
    input,
    model,
    OnInit,
} from "@angular/core";
import { ModalDialog, popupTakesEscape } from "./Dialog";
import { warnMissingName } from "./dev-warning";

/**
 * Sheet — a panel that slides in from a screen edge as an overlay
 *
 * Headless Angular component. Renders the semantic HTML root with the
 * kebab-case class hook `sheet` and the consumer-provided `className`.
 * Ships zero CSS; the consumer styles via the class hook.
 *
 * Modal: while `open` it renders a native `<dialog>` opened with `showModal()`, so the page behind it is inert,
 * Tab stays inside, Escape (keydown or the native `cancel`) sets `open` to false, and focus returns to the
 * element that opened it.
 */
@Component({
    selector: "lily-sheet",
    standalone: true,
    template: `@if (open()) {
    <dialog
      [lilyModalDialog]="true"
      class="sheet {{ className() }}"
      tabindex="-1"
      aria-modal="true"
      [attr.aria-label]="label() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      [attr.data-side]="side()"
      (keydown)="onKeydown($event)"
      (cancel)="onCancel($event)"
      (close)="$any($event.currentTarget).open || open.set(false)"
    ><ng-content /></dialog>
  }`,
    imports: [ModalDialog],
    host: { "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sheet implements OnInit {
    private readonly lilyHost = inject(ElementRef);

    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** Whether the panel is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    /** Edge the panel attaches to; exposed as `data-side`. */
    readonly side = input<"left" | "right" | "top" | "bottom">("right");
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
        const host: HTMLElement = this.lilyHost.nativeElement;
        warnMissingName(
            "Sheet",
            this.label(),
            host.getAttribute("aria-label"),
            this.ariaLabelledby(),
        );
    }
}
