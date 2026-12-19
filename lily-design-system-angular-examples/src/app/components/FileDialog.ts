import { ChangeDetectionStrategy, Component, input, model, OnInit } from "@angular/core";
import { warnMissingName } from "./dev-warning";

import { ModalDialog } from "./Dialog";

/**
 * FileDialog — a dialog for browsing and selecting files
 *
 * Headless Angular component: a `<dialog tabindex="-1">` named by `label` (aria-label) holding the consumer's file
 * UI. Opened with `showModal()` while `open` (ModalDialog, tasks.md P14-T4), so the page behind is inert and Tab
 * stays inside; Escape and the native `cancel` and `close` events write `open` back. Ported from the Svelte reference
 * on 2026-10-30; it was a stub with a one-way `open` before. Ships zero CSS.
 */
@Component({
    selector: "lily-file-dialog",
    standalone: true,
    template: `<dialog
    class="file-dialog {{ className() }}"
    tabindex="-1"
    [attr.aria-label]="label() || ariaLabel() || null"
    [attr.aria-labelledby]="ariaLabelledby() || null"
    aria-modal="true"
    [lilyModalDialog]="open()"
    (keydown)="onKeydown($event)"
    (cancel)="onCancel($event)"
    (close)="$any($event.currentTarget).open || open.set(false)"
  ><ng-content /></dialog>`,
    imports: [ModalDialog],
    host: { "[attr.aria-label]": "null", "[attr.aria-labelledby]": "null" },
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FileDialog implements OnInit {
    readonly label = input<string>("");
    /** The id of visible text that names this, written as `aria-labelledby`; it goes on the element inside, not the host. */
    readonly ariaLabelledby = input<string | undefined>(undefined, { alias: "aria-labelledby" });
    /** An accessible name written as `aria-label`; like `label`, it goes on the element inside, not the host. */
    readonly ariaLabel = input<string | undefined>(undefined, { alias: "aria-label" });
    /** Whether the dialog is shown. Two-way bindable; Escape sets it to false. */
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
        warnMissingName("FileDialog", this.label(), this.ariaLabel(), this.ariaLabelledby());
    }
}
