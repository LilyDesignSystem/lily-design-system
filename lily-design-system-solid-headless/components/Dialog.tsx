// Dialog component
//
// A modal or non-modal dialog that overlays the main interface to communicate
// information or prompt users for input. Uses the native <dialog> element with
// conditional rendering. Common use cases include confirmations, alerts, forms,
// settings, and any interaction requiring focused user attention.
//
// Props:
//   class — string, optional. CSS class name.
//   open — boolean, default false. Whether the dialog is visible; bindable.
//   label — string, required. Accessible name for the dialog.
//   modal — boolean, default true. Whether the dialog behaves as a modal.
//   initialFocus — element or function, optional. Where focus goes on opening, instead of the first focusable element.
//   returnFocus — element or function, optional. Where focus goes on closing, instead of the element that opened it.
//   closeOnBackdrop — boolean, default false. A click on the backdrop closes it; a selection dragged out of it does not.
//   children — JSX.Element, required. Dialog body content.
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

import type { JSX } from "@solidjs/web";
import { createEffect, createSignal, omit, createMemo } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";
import {
    attachBackdropDismiss,
    focusChosen,
    returnTarget,
    type DialogFocus,
    type FocusTarget,
} from "./dialog-options";
import { openerOf } from "./dialog-opener";
import { popModal, pushModal } from "./modal-stack";

/**
 * Open a `<dialog>` while `active`: with `showModal()` when `modal` (top layer, inert page behind, Tab trapped,
 * Escape fires `cancel`), else with the `open` attribute. Where `showModal` is missing (jsdom) it falls back to the
 * attribute. Focus moves in on open and returns, on close, to the element that had it (tasks.md P14-T4; the same
 * logic as the Svelte catalog's Dialog/modal.ts). Drawer, Sheet and SlideOutDrawer use it too: the one copy in this
 * catalog (tasks.md P50-T31). `focus` gives the caller's choices when they are needed; `backdrop` is called when the
 * backdrop is clicked (tasks.md P85-T16).
 */
export function useModalDialog(
    ref: { current: HTMLDialogElement | null },
    active: () => boolean,
    modal: () => boolean = () => true,
    focus: () => DialogFocus = () => ({}),
    backdrop?: () => void,
): void {
    createEffect(
        followed(() => [active(), modal()] as const),
        ([isActive, isModal]) => {
            const node = ref.current;
            if (!isActive || !node) return;
            const opener = openerOf(node.ownerDocument);
            const native = isModal && typeof node.showModal === "function";
            if (!node.open) {
                if (native) node.showModal();
                else node.setAttribute("open", "");
            }
            // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert and
            // aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
            if (isModal) pushModal(node, native);
            // showModal() focuses the first focusable descendant itself; where it is missing do the same, else the dialog.
            if (
                !focusChosen(node, focus().initialFocus) &&
                !node.contains(document.activeElement)
            ) {
                const first = node.querySelector<HTMLElement>(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
                );
                (first ?? node).focus();
            }
            const stop = backdrop && attachBackdropDismiss(node, backdrop);
            return () => {
                stop?.();
                if (isModal) popModal(node);
                if (node.open) {
                    if (typeof node.close === "function") node.close();
                    else node.removeAttribute("open");
                }
                const target = returnTarget(focus().returnFocus, opener);
                if (!target || target === document.body || !target.isConnected) return;
                // Only when focus went with this dialog: when another dialog is on top and holds focus, closing the one
                // beneath must leave focus where it is (tasks.md P85-T20).
                const active = document.activeElement;
                if (!active || active === document.body || node.contains(active)) target.focus();
            };
        },
    );
}

export interface DialogProps {
    class?: string;
    /** Whether the dialog is visible. Bindable. */
    open?: boolean;
    /** Accessible name for the dialog. Required unless aria-labelledby names it. */
    label?: string;
    /** Whether the dialog is modal. */
    modal?: boolean;
    /** When false, Escape and the native cancel request do not close it. */
    dismissible?: boolean;
    /** Where focus goes on opening, instead of the first focusable element. */
    initialFocus?: FocusTarget;
    /** Where focus goes on closing, instead of the element that opened it. */
    returnFocus?: FocusTarget;
    /**
     * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box, and it never
     * closes when `dismissible` is false (tasks.md P85-T16).
     */
    closeOnBackdrop?: boolean;
    /** Dialog content. */
    children: JSX.Element;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Dialog(props: DialogProps) {
    const p = withDefaults(
        { class: "" as const, open: false, modal: true, dismissible: true, closeOnBackdrop: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "open",
        "label",
        "modal",
        "dismissible",
        "initialFocus",
        "returnFocus",
        "closeOnBackdrop",
        "onChange",
        "children",
    );
    warnMissingName("Dialog", p.label, p["aria-label"], p["aria-labelledby"]);
    const [open, setOpen] = createSignal(createMemo(() => p.open));
    const ref: { current: HTMLDialogElement | null } = { current: null };

    useModalDialog(
        ref,
        open,
        () => p.modal,
        () => ({ initialFocus: p.initialFocus, returnFocus: p.returnFocus }),
        () => {
            if (p.closeOnBackdrop && p.dismissible) dismiss();
        },
    );

    function dismiss() {
        setOpen(false);
        p.onChange?.(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (
            event.key === "Escape" &&
            !event.defaultPrevented &&
            !popupTakesEscape(event.currentTarget as Element)
        ) {
            event.preventDefault();
            if (p.dismissible) dismiss();
        }
    }

    function handleCancel(event: Event) {
        event.preventDefault();
        if (p.dismissible) dismiss();
    }

    // A dialog already taken out of the page closes late: its close event must not reach the caller, who may have
    // opened another dialog in its place (tasks.md P85-T20).
    function handleClose(event: Event) {
        if ((event.currentTarget as Element).isConnected) dismiss();
    }

    return (
        <>
            {open() && (
                <dialog
                    ref={(el) => (ref.current = el)}
                    class={`dialog ${p.class}`}
                    tabindex={attr(-1)}
                    aria-label={p.label || undefined}
                    aria-modal={attr(p.modal || undefined)}
                    onKeyDown={handleKeyDown}
                    onCancel={handleCancel}
                    onClose={handleClose}
                    {...restProps}
                >
                    {p.children}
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
