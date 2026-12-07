import { ChangeDetectionStrategy, Component, input, model } from "@angular/core";

import { ModalDialog } from "./Dialog";

/**
 * TimeoutDialog — a modal dialog warning users before session timeout
 *
 * Headless Angular component: a `<dialog role="alertdialog">` named by `label` (aria-label) holding the consumer's
 * warning and actions. Shown while `open` with `showModal()` (ModalDialog, tasks.md P14-T4): top layer, inert page,
 * Tab trapped; focus returns to the opener when it closes. The consumer's actions decide when the warning ends; when
 * Escape dismisses it, `openChange` reports it (the dialog's own events do not reach this element), which an app never
 * treats as an extension of the session. Ships zero CSS.
 */
@Component({
    selector: "lily-timeout-dialog",
    standalone: true,
    template: `<dialog
    class="timeout-dialog {{ className() }}"
    role="alertdialog"
    aria-modal="true"
    [attr.aria-label]="label() || null"
    [lilyModalDialog]="open()"
    (cancel)="open.set(false)"
    (close)="onClose($event)"
  ><ng-content /></dialog>`,
    imports: [ModalDialog],
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TimeoutDialog {
    readonly label = input<string>("");
    /** Whether the warning is shown. Two-way bindable; Escape sets it to false. */
    readonly open = model<boolean>(false);
    readonly className = input<string>("");

    protected onClose(event: Event): void {
        // The close event arrives late: a warning shown again meanwhile stays shown.
        if (!(event.target as HTMLDialogElement).open) this.open.set(false);
    }
}
