// Show a <dialog> as a real modal, or as a plain open dialog.
//
// A modal dialog is opened with `showModal()`: the browser puts it in the top layer, makes the rest of the page
// inert (no pointer, no keyboard, no assistive-technology access behind it), traps Tab inside it, moves focus to
// it and returns focus to the opener when it closes. Setting the `open` attribute does none of that, so a dialog
// that only sets `open` and says `aria-modal="true"` claims a modality it does not have.
//
// Where `showModal` is missing (jsdom, very old browsers) the dialog falls back to the `open` attribute, which
// keeps it visible and testable. Used as `use:modalDialog={modal}`.

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function modalDialog(node: HTMLDialogElement, enabled: boolean) {
    let modal = enabled;
    // Where focus was when the dialog opened. A native close() would hand focus back there, but Svelte takes the element
    // out of the page before this action's cleanup runs, so by then the browser can no longer do it: we do.
    const opener =
        typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null);

    function show(): void {
        if (!node.open) {
            if (modal && typeof node.showModal === "function") node.showModal();
            else node.setAttribute("open", "");
        }
        // A non-modal dialog gets no focus from the browser (Dialog renders it already `open`). Move it in, as React, Vue,
        // Angular, Solid, Web Components and Blazor do, so Escape and Tab work from the first key press (tasks.md
        // P50-T30): the element marked autofocus, else the first focusable one, else the dialog itself.
        if (!modal && !node.contains?.(document.activeElement)) {
            const first =
                node.querySelector?.<HTMLElement>("[autofocus]") ??
                node.querySelector?.<HTMLElement>(FOCUSABLE);
            (first ?? node).focus?.();
        }
    }

    function hide(): void {
        if (!node.open) return;
        if (typeof node.close === "function") node.close();
        else node.removeAttribute("open");
    }

    show();
    return {
        update(next: boolean) {
            if (next === modal) return;
            // Modal and non-modal are different openings: close the old one and open the new one.
            hide();
            modal = next;
            show();
        },
        destroy() {
            hide();
            if (!opener || opener === document.body || !opener.isConnected) return;
            // Only when focus went with this dialog: when another dialog is on top and holds focus (a recovery dialog
            // above a form), closing the one beneath must leave focus where it is.
            const active = document.activeElement;
            if (!active || active === document.body || node.contains(active)) opener.focus();
        },
    };
}

/**
 * Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4). A popover="auto" popup inside a modal,
 * such as a dropdown menu, a popover or a picker, is closed by the browser on Escape; the dialog's own Escape handler
 * must then leave the dialog open, so the first Escape closes the popup and only a second one closes the dialog.
 * Where the browser has no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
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
