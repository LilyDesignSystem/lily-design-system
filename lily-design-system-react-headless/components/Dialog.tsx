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
//   initialFocus — HTMLElement or () => HTMLElement, optional. Where focus goes on opening, instead of the first
//     focusable element.
//   returnFocus — HTMLElement or () => HTMLElement, optional. Where focus goes on closing, instead of the element that
//     opened it (tasks.md P96-T53, as in the Svelte catalog).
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
//   - Uses controlled on open for two-way state binding; a changed open prop is applied in the same render, and the
//     dialog is shown before paint (useLayoutEffect), so the key press after opening is the dialog's (P96-T53)
//   - Dialog is removed from DOM entirely when open is false
//   - A modal dialog is opened with .showModal() (useModalDialog): top layer, inert page, Tab trapped; a
//     non-modal one (modal={false}) with the open attribute. The native cancel (Escape) and close events keep
//     open in step, and focus returns to the opener on close.
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
//   - MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
//   - WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog

import React, { useEffect, useLayoutEffect, useRef } from "react";
import { useFollowedProp } from "./followed-prop";
import { warnMissingName } from "./dev-warning";
import { available } from "./focus-availability";
import { popModal, pushModal } from "./modal-stack";

// Before paint, so a dialog opened by a render is modal and holds focus when that render's commit ends: the next key
// press is the dialog's, never the page's behind it (tasks.md P96-T53). useEffect on the server, where neither runs.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** An element to focus, or a function that finds one when it is needed (the Svelte catalog's Dialog/modal.ts). */
export type FocusTarget = HTMLElement | null | undefined | (() => HTMLElement | null | undefined);

export interface ModalFocusOptions {
    /** Where focus goes when the dialog opens, instead of the first focusable element. */
    initialFocus?: FocusTarget;
    /** Where focus goes when the dialog closes, instead of the element that opened it. */
    returnFocus?: FocusTarget;
}

const resolve = (target: FocusTarget): HTMLElement | null | undefined =>
    typeof target === "function" ? target() : target;

const FOCUSABLE =
    'button, [href], input, select, textarea, summary, [contenteditable]:not([contenteditable="false"]), [tabindex]';

function activeElement(scope: Document | ShadowRoot): Element | null {
    let active = scope.activeElement;
    while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
    return active;
}

// Safari may leave focus on the body when a button is clicked. In that case
// recover the opener from the click still being dispatched.
function openerOf(node: HTMLDialogElement): HTMLElement | null {
    const doc = node.ownerDocument;
    const active = activeElement(node.getRootNode() as Document | ShadowRoot) ?? activeElement(doc);
    if (active && active !== doc.body && active !== doc.documentElement)
        return active as HTMLElement;
    const from = doc.defaultView?.event?.target;
    return from && "closest" in from ? (from as Element).closest<HTMLElement>(FOCUSABLE) : null;
}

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
    focus: ModalFocusOptions = {},
): void {
    // The latest targets: a function given inline is a new one each render, and must not reopen the dialog.
    const targets = useRef(focus);
    targets.current = focus;
    // What the latest render asked for, read by the clean-up to tell a reconfiguration from a closing.
    const latest = useRef({ active, modal });
    latest.current = { active, modal };
    // The element that had focus when the dialog opened, noted before showModal() moves it.
    const opened = useRef<{
        opener: HTMLElement;
        id: string;
        scope: Document | ShadowRoot;
    } | null>(null);

    function show(node: HTMLDialogElement, asModal: boolean): void {
        const native = asModal && typeof node.showModal === "function";
        if (!node.open) {
            if (native) node.showModal();
            else node.setAttribute("open", "");
        }
        // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert and
        // aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
        if (asModal) pushModal(node, native);
        const chosen = resolve(targets.current.initialFocus);
        if (chosen && node.contains(chosen) && available(chosen)) chosen.focus();
        // Keep the browser's focus choice. In the fallback, a hidden input,
        // a disabled button or a failed initialFocus must not strand focus.
        const scope = node.getRootNode() as Document | ShadowRoot;
        if (node.contains(scope.activeElement)) return;
        for (const candidate of node.querySelectorAll<HTMLElement>(FOCUSABLE)) {
            if (candidate.tabIndex < 0 && !candidate.isContentEditable) continue;
            if (!available(candidate)) continue;
            candidate.focus();
            if (node.contains(scope.activeElement)) return;
        }
        node.focus();
    }

    // Opening, before paint, so the key press after the render that opened it is the dialog's (tasks.md P96-T53).
    useBeforePaint(() => {
        const node = ref.current;
        if (!active || !node || node.open) return;
        const opener = openerOf(node);
        opened.current = opener
            ? { opener, id: opener.id, scope: opener.getRootNode() as Document | ShadowRoot }
            : null;
        show(node, modal);
    }, [ref, active, modal]);

    // Closing, as a passive effect's clean-up, after the commit that closed it: a layout clean-up runs in the middle of
    // that commit, while an opener the same render takes away (a menu button gone at a wider viewport) is still in the
    // page, and the browser's close() would hand focus to it.
    useEffect(() => {
        const node = ref.current;
        if (!active || !node) return;
        return () => {
            if (modal) popModal(node);
            if (node.open) {
                if (typeof node.close === "function") node.close();
                else node.removeAttribute("open");
            }
            // Still wanted, with another modal setting: open it again the new way, and leave focus in it.
            if (node.isConnected && latest.current.active && ref.current === node) {
                show(node, latest.current.modal);
                return;
            }
            const saved = opened.current;
            // The returnFocus target, else the opener; an opener re-rendered while the dialog was open (a list row
            // replaced) is found again by its id.
            let target = resolve(targets.current.returnFocus);
            if (!target?.isConnected) target = saved?.opener;
            if (saved && !target?.isConnected && saved.id)
                target = saved.scope.getElementById(saved.id);
            if (!target?.isConnected || target === node.ownerDocument.body || !available(target))
                return;
            // Only when focus went with this dialog: when another dialog is on top and holds focus (a recovery dialog
            // above a form), closing the one beneath must leave focus where it is (tasks.md P85-T20).
            const active = activeElement(node.ownerDocument);
            if (
                !active ||
                active === node.ownerDocument.body ||
                active === saved?.opener ||
                node.contains(active)
            ) {
                target.focus();
            }
        };
    }, [ref, active, modal]);
}

/**
 * A dialog's own `open` state, following a changed `open` prop in the same render, not in an effect one render later: a
 * dialog opened by the consumer is modal when that render commits, so an Escape straight after opening is the dialog's
 * (tasks.md P96-T53; Drawer, Sheet, SlideOutDrawer and LightboxDialog since P96-T60).
 */
export function useOpenProp(openProp: boolean): [boolean, (open: boolean) => void] {
    return useFollowedProp(openProp, openProp);
}

/**
 * Close a modal dialog when its backdrop is clicked, if the consumer opted in (tasks.md P85-T16). A click on the backdrop
 * reaches the `<dialog>` itself, at a point outside its box. The press must start there too: a text selection dragged from
 * inside the dialog and released outside it ends with the same click, and must not close it.
 */
export function useBackdropDismiss(
    ref: React.RefObject<HTMLDialogElement | null>,
    enabled: boolean,
    close: () => void,
): void {
    const latest = useRef(close);
    latest.current = close;
    useEffect(() => {
        const node = ref.current;
        if (!enabled || !node) return;
        let pressedOutside = false;
        const outside = (event: MouseEvent) => {
            if (event.target !== node) return false;
            const box = node.getBoundingClientRect();
            return (
                event.clientX < box.left ||
                event.clientX > box.right ||
                event.clientY < box.top ||
                event.clientY > box.bottom
            );
        };
        const onPress = (event: PointerEvent) => {
            pressedOutside = !event.defaultPrevented && event.button === 0 && outside(event);
        };
        const onCancel = () => {
            pressedOutside = false;
        };
        const onClick = (event: MouseEvent) => {
            if (pressedOutside && !event.defaultPrevented && outside(event)) latest.current();
            pressedOutside = false;
        };
        node.addEventListener("pointerdown", onPress);
        node.addEventListener("pointercancel", onCancel);
        node.addEventListener("click", onClick);
        return () => {
            node.removeEventListener("pointerdown", onPress);
            node.removeEventListener("pointercancel", onCancel);
            node.removeEventListener("click", onClick);
        };
    }, [ref, enabled]);
}

export type DialogEvents = Pick<
    React.DialogHTMLAttributes<HTMLDialogElement>,
    "onKeyDown" | "onCancel" | "onClose"
>;

// React forwards cancel and close through the component tree, including
// across portals. Only the dialog that received the event should dismiss.
export function dialogDismissHandlers(
    listeners: DialogEvents,
    dismiss: () => void,
    dismissible = true,
    otherKey?: React.KeyboardEventHandler<HTMLDialogElement>,
) {
    return {
        onKeyDown(event: React.KeyboardEvent<HTMLDialogElement>) {
            listeners.onKeyDown?.(event);
            if (
                event.defaultPrevented ||
                event.nativeEvent.isComposing ||
                event.nativeEvent.keyCode === 229
            )
                return;
            const target = event.target as Element;
            if (target.closest("dialog") !== event.currentTarget) return;
            if (event.key !== "Escape") {
                otherKey?.(event);
                return;
            }
            if (popupTakesEscape(event.currentTarget)) return;
            event.preventDefault();
            if (dismissible) dismiss();
        },
        onCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
            if (event.target !== event.currentTarget) return;
            listeners.onCancel?.(event);
            if (event.defaultPrevented) return;
            event.preventDefault();
            if (dismissible && !popupTakesEscape(event.currentTarget)) dismiss();
        },
        onClose(event: React.SyntheticEvent<HTMLDialogElement>) {
            if (event.target !== event.currentTarget) return;
            listeners.onClose?.(event);
            dismiss();
        },
    };
}

export interface DialogProps extends DialogEvents {
    className?: string;
    /** Whether the dialog is visible. Bindable. */
    open?: boolean;
    /** Accessible name for the dialog. Required unless aria-labelledby names it. */
    label?: string;
    /** Whether the dialog is modal. */
    modal?: boolean;
    /** When false, Escape and the native cancel request do not close it. */
    dismissible?: boolean;
    /**
     * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box, and it never
     * closes when `dismissible` is false (tasks.md P85-T16).
     */
    closeOnBackdrop?: boolean;
    /** Where focus goes on opening, instead of the first focusable element. */
    initialFocus?: FocusTarget;
    /** Where focus goes on closing, instead of the element that opened it (tasks.md P96-T53). */
    returnFocus?: FocusTarget;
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
    closeOnBackdrop = false,
    initialFocus,
    returnFocus,
    onChange,
    children,
    ...restProps
}: DialogProps) {
    warnMissingName("Dialog", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [open, setOpen] = useOpenProp(openProp);
    const ref = useRef<HTMLDialogElement>(null);

    useModalDialog(ref, open, modal, { initialFocus, returnFocus });

    function dismiss() {
        setOpen(false);
        onChange?.(false);
    }
    useBackdropDismiss(ref, open && closeOnBackdrop && dismissible, dismiss);

    return (
        <>
            {open && (
                <dialog
                    ref={ref}
                    className={`dialog ${className}`}
                    tabIndex={-1}
                    aria-label={label || undefined}
                    aria-modal={modal || undefined}
                    {...restProps}
                    {...dialogDismissHandlers(restProps, dismiss, dismissible)}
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
