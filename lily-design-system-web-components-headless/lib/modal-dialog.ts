// Show and hide a <dialog> as a real modal (tasks.md P14-T4), shared by dialog, alert-dialog, file-dialog,
// timeout-dialog, drawer, sheet and slide-out-drawer, the one copy in this catalog (tasks.md P50-T31); the same logic
// as the Svelte catalog's Dialog/modal.ts.
//
// `sync(open, modal)` opens the dialog with showModal() when `modal` (top layer, inert page behind, Tab trapped,
// Escape firing `cancel`), else with the `open` attribute, which is also the fallback where showModal is missing
// (jsdom). Opening moves focus to the first focusable descendant (as showModal does), else the dialog; closing
// returns focus to the element that had it when the dialog opened.

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export class ModalDialogState {
    readonly #dialog: HTMLDialogElement;
    #opener: HTMLElement | null = null;

    constructor(dialog: HTMLDialogElement) {
        this.#dialog = dialog;
    }

    sync(open: boolean, modal = true): void {
        const dialog = this.#dialog;
        if (open && !dialog.open) {
            this.#opener = document.activeElement as HTMLElement | null;
            if (modal && dialog.isConnected && typeof dialog.showModal === "function")
                dialog.showModal();
            else dialog.setAttribute("open", "");
            if (!dialog.contains(document.activeElement)) {
                (dialog.querySelector<HTMLElement>(FOCUSABLE) ?? dialog).focus();
            }
        } else if (!open && dialog.open) {
            // Only when focus is with this dialog: when another dialog is on top and holds focus, closing the one
            // beneath must leave focus where it is (tasks.md P85-T20).
            const active = document.activeElement;
            const hadFocus = !active || active === document.body || dialog.contains(active);
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
            const opener = this.#opener;
            this.#opener = null;
            if (hadFocus && opener && opener !== document.body && opener.isConnected)
                opener.focus();
        }
    }
}

/**
 * Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4a). A popover="auto" popup inside a modal,
 * such as a dropdown menu or a popover, is closed by the browser on Escape; the dialog's own Escape handler must then
 * leave the dialog open, so the first Escape closes the popup and only a second one closes the dialog. Where the
 * browser has no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
 */
export function popupTakesEscape(dialog: Element): boolean {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}
