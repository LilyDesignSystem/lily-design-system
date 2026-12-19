import { ChangeDetectionStrategy, Component, input, model, OnInit, output } from "@angular/core";
import { ModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

/**
 * LightboxDialog — a modal dialog that shows one picture at full size, with a close button and optional previous and
 * next buttons for a gallery. While `open` it renders a native `<dialog>` opened with `showModal()`, so the page behind
 * is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only report (the
 * `previous` and `next` outputs): the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous
 * and next, swapped in right-to-left. Project the picture as content and the caption as an element with `caption`.
 */
@Component({
    selector: "lily-lightbox-dialog",
    standalone: true,
    template: `@if (open()) {
    <dialog
      [lilyModalDialog]="true"
      class="lightbox-dialog {{ className() }}"
      tabindex="-1"
      aria-modal="true"
      [attr.aria-label]="label() || ariaLabel() || null"
      [attr.aria-labelledby]="ariaLabelledby() || null"
      (keydown)="onKeydown($event)"
      (cancel)="onCancel($event)"
      (close)="$any($event.currentTarget).open || open.set(false)"
    >
      <button type="button" class="lightbox-dialog-close" (click)="open.set(false)">{{ closeLabel() }}</button>
      <figure class="lightbox-dialog-figure">
        <ng-content />
        <figcaption class="lightbox-dialog-caption"><ng-content select="[caption]" /></figcaption>
      </figure>
      @if (previousLabel()) {
        <button type="button" class="lightbox-dialog-previous" (click)="previous.emit()">{{ previousLabel() }}</button>
      }
      @if (nextLabel()) {
        <button type="button" class="lightbox-dialog-next" (click)="next.emit()">{{ nextLabel() }}</button>
      }
    </dialog>
  }`,
    imports: [ModalDialog],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LightboxDialog implements OnInit {
    /** The dialog's name. */
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** The close button's text. */
    readonly closeLabel = input<string>("");
    /** A previous button with this text. */
    readonly previousLabel = input<string>("");
    /** A next button with this text. */
    readonly nextLabel = input<string>("");
    readonly className = input<string>("");
    /** The dialog is open. Two-way: [(open)]. */
    readonly open = model<boolean>(false);
    /** Show the previous picture. */
    readonly previous = output<void>();
    /** Show the next picture. */
    readonly next = output<void>();

    protected onKeydown(event: KeyboardEvent): void {
        if (event.defaultPrevented) return;
        if (event.key === "Escape") {
            event.preventDefault();
            this.open.set(false);
            return;
        }
        // Alt, Ctrl and Meta arrows are the browser's (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
        const forward = (event.key === "ArrowRight") !== rtl;
        if (forward && this.nextLabel()) {
            event.preventDefault();
            this.next.emit();
        } else if (!forward && this.previousLabel()) {
            event.preventDefault();
            this.previous.emit();
        }
    }

    protected onCancel(event: Event): void {
        event.preventDefault();
        this.open.set(false);
    }

    ngOnInit(): void {
        warnMissingName("LightboxDialog", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
