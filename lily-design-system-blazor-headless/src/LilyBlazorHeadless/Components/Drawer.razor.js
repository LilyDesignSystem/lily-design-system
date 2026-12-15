// Modal dialog interop for Drawer, Sheet and SlideOutDrawer (tasks.md P18-T6).
//
// C# cannot call showModal(), so the three modal panels load this collocated module after they render their
// <dialog>. showModal() puts the dialog in the top layer, makes the page behind it inert, traps Tab inside it and
// turns Escape into a `cancel` event (the component closes on it). Where showModal is missing it falls back to the
// `open` attribute. open() returns a handle whose close() closes the dialog and gives focus back to the element
// that had it when the dialog opened.

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

// An Escape a widget inside the dialog handled (a combobox closing its list) must not close the dialog too. A .NET
// handler cannot read defaultPrevented, but Blazor delegates events at the document, so stopping one here keeps it from
// C#. A prevented Escape raises no native `cancel`, so the dialog stays open.
// The same for an Escape that closes a popover="auto" open inside the dialog (a dropdown menu, a popover): the browser
// closes the popup and raises no `cancel`, and Dialog's own keydown handler must not close the dialog (tasks.md P76-T4a).
function popupTakesEscape(dialog) {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}

function guardEscape(event) {
    if (event.key !== "Escape") return;
    if (event.defaultPrevented || popupTakesEscape(event.currentTarget)) event.stopPropagation();
}

// `modal` (default true) opens with showModal(); false, or a missing showModal, with the open attribute. Also used by
// Dialog, AlertDialog, FileDialog and TimeoutDialog (tasks.md P14-T4).
export function open(dialog, modal = true) {
    const opener = document.activeElement;
    dialog.addEventListener("keydown", guardEscape);
    if (!dialog.open) {
        if (modal && typeof dialog.showModal === "function") dialog.showModal();
        else dialog.setAttribute("open", "");
    }
    // showModal() focuses the first focusable descendant itself; do the same otherwise, else the dialog.
    if (!dialog.contains(document.activeElement))
        (dialog.querySelector(FOCUSABLE) ?? dialog).focus();
    return {
        close() {
            dialog.removeEventListener("keydown", guardEscape);
            // Only when focus is with this dialog (or lost to the page, as when Blazor has already removed it): when
            // another dialog is on top and holds focus, closing the one beneath must leave focus there (P85-T20).
            const active = document.activeElement;
            const hadFocus = !active || active === document.body || dialog.contains(active);
            if (dialog.open) {
                if (typeof dialog.close === "function") dialog.close();
                else dialog.removeAttribute("open");
            }
            if (hadFocus && opener && opener !== document.body && opener.isConnected)
                opener.focus();
        },
    };
}
