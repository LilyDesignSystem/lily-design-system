// Dialog component
//
// A modal or non-modal dialog that overlays the main interface to communicate
// information or prompt users for input. Uses the native <dialog> element with
// conditional rendering. Common use cases include confirmations, alerts, forms,
// settings, and any interaction requiring focused user attention.
//
// Props:
//   className — string, optional. CSS class name.
//   open — boolean, default false. Whether the dialog is visible; bindable.
//   label — string. Accessible name for the dialog. Required unless aria-labelledby names it from a visible
//     heading inside it; an empty label renders no aria-label.
//   modal — boolean, default true. Whether the dialog behaves as a modal.
//   dismissible — boolean, default true. When false, Escape and the native cancel request leave the dialog open,
//     for a mandatory action; the caller closes it by setting open to false.
//   children — ReactNode, required. Dialog body content.
//   ...restProps — additional HTML attributes spread onto the <dialog> element.
//
// Syntax:
//   <Dialog label="Confirm" open={open} onChange={setOpen}>Content here</Dialog>
//
// Examples:
//
//   <Dialog label="Confirm action" open={showDialog} onChange={setShowDialog}>
//     <p>Are you sure you want to proceed?</p>
//     <button onClick={() => setShowDialog(false)}>Cancel</button>
//     <button onClick={() => { handleConfirm(); setShowDialog(false); }}>Confirm</button>
//   </Dialog>
//
//
//   <Dialog label="Notification" open={showNotice} onChange={setShowNotice} modal={false}>
//     <p>Your file has been saved.</p>
//   </Dialog>
//
// Keyboard:
//   - Escape: closes the dialog by setting open to false
//
// Accessibility:
//   - role="dialog" provided natively by the <dialog> element
//   - aria-label provides the accessible name
//   - aria-modal="true" when modal prop is true, indicating focus trap
//   - tabindex="-1" allows the dialog to receive focus for keyboard events
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses controlled on open for two-way state binding
//   - Dialog is removed from DOM entirely when open is false
//   - A modal dialog is opened with .showModal() (useModalDialog): top layer, inert page, Tab trapped; a
//     non-modal one (modal={false}) with the open attribute. The native cancel (Escape) and close events keep
//     open in step, and focus returns to the opener on close.
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
//   - MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
//   - WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog

import React, { useEffect, useRef, useState } from "react";
import { warnMissingName } from "./dev-warning";
import { popModal, pushModal } from "./modal-stack";

/**
 * Open a `<dialog>` while `active`: with `showModal()` when `modal` (top layer, inert page behind, Tab trapped,
 * Escape fires `cancel`), else with the `open` attribute. Where `showModal` is missing (jsdom) it falls back to the
 * attribute. Focus moves in on open and returns, on close, to the element that had it (tasks.md P14-T4; the same
 * logic as the Svelte catalog's Dialog/modal.ts). Drawer, Sheet and SlideOutDrawer use it too: the one copy in this
 * catalog (tasks.md P50-T31).
 */
export function useModalDialog(
    ref: React.RefObject<HTMLDialogElement | null>,
    active: boolean,
    modal = true,
): void {
    useEffect(() => {
        const node = ref.current;
        if (!active || !node) return;
        const opener = document.activeElement as HTMLElement | null;
        const native = modal && typeof node.showModal === "function";
        if (!node.open) {
            if (native) node.showModal();
            else node.setAttribute("open", "");
        }
        // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert and
        // aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
        if (modal) pushModal(node, native);
        // showModal() focuses the first focusable descendant itself; where it is missing do the same, else the dialog.
        if (!node.contains(document.activeElement)) {
            const first = node.querySelector<HTMLElement>(
                'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
            );
            (first ?? node).focus();
        }
        return () => {
            if (modal) popModal(node);
            if (node.open) {
                if (typeof node.close === "function") node.close();
                else node.removeAttribute("open");
            }
            if (!opener || opener === document.body || !opener.isConnected) return;
            // Only when focus went with this dialog: when another dialog is on top and holds focus (a recovery dialog
            // above a form), closing the one beneath must leave focus where it is (tasks.md P85-T20).
            const active = document.activeElement;
            if (!active || active === document.body || node.contains(active)) opener.focus();
        };
    }, [ref, active, modal]);
}

export interface DialogProps {
    className?: string;
    /** Whether the dialog is visible. Bindable. */
    open?: boolean;
    /** Accessible name for the dialog. Required unless aria-labelledby names it. */
    label?: string;
    /** Whether the dialog is modal. */
    modal?: boolean;
    /** When false, Escape and the native cancel request do not close it. */
    dismissible?: boolean;
    /** Dialog content. */
    children: React.ReactNode;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Dialog({
    className = "",
    open: openProp = false,
    label,
    modal = true,
    dismissible = true,
    onChange,
    children,
    ...restProps
}: DialogProps) {
    warnMissingName("Dialog", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [open, setOpen] = useState(openProp);
    const ref = useRef<HTMLDialogElement>(null);

    // Sync internal state when the prop changes externally.
    useEffect(() => {
        setOpen(openProp);
    }, [openProp]);

    useModalDialog(ref, open, modal);

    function dismiss() {
        setOpen(false);
        onChange?.(false);
    }

    function handleKeyDown(event: React.KeyboardEvent) {
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget)
        ) {
            event.preventDefault();
            if (dismissible) dismiss();
        }
    }

    function handleCancel(event: React.SyntheticEvent) {
        event.preventDefault();
        if (dismissible) dismiss();
    }

    return (
        <>
            {open && (
                <dialog
                    ref={ref}
                    className={`dialog ${className}`}
                    tabIndex={-1}
                    aria-label={label || undefined}
                    aria-modal={modal || undefined}
                    onKeyDown={handleKeyDown}
                    onCancel={handleCancel}
                    onClose={dismiss}
                    {...restProps}
                >
                    {children}
                </dialog>
            )}
        </>
    );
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
