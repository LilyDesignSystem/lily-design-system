import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

import { ModalDialog, popupTakesEscape } from "./Dialog";
import type { FocusTarget } from "./dialog-options";

let nextId = 0;

/**
 * AlertDialog — a modal dialog for urgent messages requiring user acknowledgment
 *
 * Headless Angular component: a `<dialog role="alertdialog" aria-modal="true">` named by its `title` (via
 * `aria-labelledby`) and described by its optional `description` (via `aria-describedby`); the projected content is
 * the consumer's actions. Opened with `showModal()` while `open` (ModalDialog, tasks.md P14-T4), so the page behind
 * is inert and Tab stays inside; the native `cancel` (Escape) and `close` events write `open` back. Ported from the
 * Svelte reference on 2026-10-30; it was a stub with `label` and no alertdialog role before. Ships zero CSS.
 */
@Component({
    selector: "lily-alert-dialog",
    standalone: true,
    template: `<dialog
    class="alert-dialog {{ className() }}"
    role="alertdialog"
    aria-modal="true"
    [attr.aria-labelledby]="titleId"
    [attr.aria-describedby]="description() ? descriptionId : null"
    [lilyModalDialog]="open()"
    [initialFocus]="initialFocus()"
    [returnFocus]="returnFocus()"
    (keydown)="onKeydown($event)"
    (cancel)="onCancel($event)"
    (close)="$any($event.currentTarget).open || open.set(false)"
  >
    <div class="alert-dialog-content">
      @switch (headingLevel()) {
        @case (1) {
          <h1 class="alert-dialog-title" [id]="titleId">{{ title() }}</h1>
        }
        @case (2) {
          <h2 class="alert-dialog-title" [id]="titleId">{{ title() }}</h2>
        }
        @case (3) {
          <h3 class="alert-dialog-title" [id]="titleId">{{ title() }}</h3>
        }
        @case (4) {
          <h4 class="alert-dialog-title" [id]="titleId">{{ title() }}</h4>
        }
        @case (5) {
          <h5 class="alert-dialog-title" [id]="titleId">{{ title() }}</h5>
        }
        @case (6) {
          <h6 class="alert-dialog-title" [id]="titleId">{{ title() }}</h6>
        }
        @default {
          <p class="alert-dialog-title" [id]="titleId"><strong>{{ title() }}</strong></p>
        }
      }
      @if (description()) {
        <p class="alert-dialog-description" [id]="descriptionId">{{ description() }}</p>
      }
      <ng-content />
    </div>
  </dialog>`,
    imports: [ModalDialog],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertDialog {
    /** The dialog title, referenced by aria-labelledby (required by the contract). */
    readonly title = input<string>("");
    /** The dialog message, referenced by aria-describedby. */
    readonly description = input<string>("");
    /**
     * Render the title as a heading of this level (`<h2>` for 2) instead of a paragraph, where the page's outline should
     * include it. The class and id are the same either way (tasks.md P85-T16).
     */
    readonly headingLevel = input<1 | 2 | 3 | 4 | 5 | 6 | undefined>(undefined);
    /** When false, Escape does not close it: for a decision that must be answered with one of its buttons. */
    readonly dismissible = input<boolean>(true);
    /** Where focus goes on opening, instead of the first focusable element: an element, or a function that finds one. */
    readonly initialFocus = input<FocusTarget>(undefined);
    /** Where focus goes on closing, instead of the element that opened it. */
    readonly returnFocus = input<FocusTarget>(undefined);
    /** Whether the dialog is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    readonly className = input<string>("");

    private readonly uid = ++nextId;
    protected readonly titleId = `alert-dialog-title-${this.uid}`;
    protected readonly descriptionId = `alert-dialog-description-${this.uid}`;

    protected onCancel(event: Event): void {
        event.preventDefault();
        if (this.dismissible()) this.open.set(false);
    }

    protected onKeydown(event: KeyboardEvent): void {
        // An open popup inside takes the first Escape (tasks.md P76-T4).
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget as Element)
        ) {
            event.preventDefault();
            if (this.dismissible()) this.open.set(false);
        }
    }
}
