// RecordEditorDialog — the surface a record editor opens in: a modal <dialog>, centred or as a side panel.
//
// It holds no state of the record. It shows the heading, a close button, the body (usually a RecordEditor) and
// optional actions, and it never closes itself: Escape and the close button call onRequestClose with a reason, and
// the caller decides (drop the unsent typing, ask first, or refuse while a write is in flight). Switching
// `placement` keeps the same DOM, so the draft and the focus survive a change of width.
//
// Props:
//   open — boolean, default false. Controlled: true calls showModal(); false closes and returns focus.
//   heading — string, REQUIRED. The dialog's visible heading and accessible name.
//   headingLevel — 2 | 3 | 4 | 5 | 6, default 2.
//   closeLabel — string, REQUIRED. Accessible name of the close button.
//   placement — "center" | "side", default "center". Reflected as data-placement for the consumer's CSS.
//   busy — boolean, default false. While true, Escape and the close button do nothing (a write is in flight);
//     aria-busy is set and the close button is aria-disabled, so focus stays where it is.
//   onRequestClose — (reason: "escape" | "close") => void. The caller sets open to false to close.
//   opener — HTMLElement | null. Where focus returns on close. Default: the element focused when it opened.
//   returnFocus — () => HTMLElement | null | undefined. Where focus goes when the opener is gone (the item was
//     removed): a heading, a list.
//   closeIcon — ReactNode. Replaces the close button's bundled icon.
//   children — ReactNode, REQUIRED. The body.
//   actions — ReactNode. A footer of actions outside the body.
//   className, ...rest — onto the <dialog>.
//
// Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
// body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
//
// Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
// clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
// dialog from seeing it.

import {
    createElement,
    useEffect,
    useId,
    useRef,
    type DialogHTMLAttributes,
    type ReactNode,
    type SyntheticEvent,
} from "react";
import { firstField, watchScrollingBody } from "./dialog-body";

export type RecordEditorDialogProps = Omit<
    DialogHTMLAttributes<HTMLDialogElement>,
    "open" | "children" | "onCancel" | "onClose"
> & {
    open?: boolean;
    heading: string;
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    closeLabel: string;
    placement?: "center" | "side";
    busy?: boolean;
    onRequestClose?: (reason: "escape" | "close") => void;
    opener?: HTMLElement | null;
    returnFocus?: () => HTMLElement | null | undefined;
    closeIcon?: ReactNode;
    children: ReactNode;
    actions?: ReactNode;
};

export function RecordEditorDialog({
    open = false,
    heading,
    headingLevel = 2,
    closeLabel,
    placement = "center",
    busy = false,
    onRequestClose,
    opener,
    returnFocus,
    closeIcon,
    children,
    actions,
    className = "",
    ...rest
}: RecordEditorDialogProps) {
    const uid = useId();
    const dialog = useRef<HTMLDialogElement>(null);
    const previous = useRef<HTMLElement | null>(null);
    // The latest props, for the effect that runs only when open changes.
    const latest = useRef({ opener, returnFocus });
    latest.current = { opener, returnFocus };

    useEffect(() => {
        const element = dialog.current;
        if (!element) return;
        if (open && !element.open) {
            // In Safari a clicked button does not take focus, so the active element can be <body>: no real opener,
            // and the returnFocus fallback is used instead.
            const active = document.activeElement;
            previous.current =
                latest.current.opener ??
                (active instanceof HTMLElement && active !== document.body ? active : null);
            element.showModal();
            // The first field of the body, not the close button: the person opened the editor to type. An element
            // with autofocus wins, as it does natively.
            firstField(element)?.focus();
        } else if (!open && element.open) {
            element.close();
            const target = previous.current?.isConnected
                ? previous.current
                : latest.current.returnFocus?.();
            previous.current = null;
            target?.focus();
        }
    }, [open]);

    const headingId = `${uid}-heading`;
    useEffect(() => {
        const body = dialog.current?.querySelector<HTMLElement>(".record-editor-dialog-body");
        return open && body ? watchScrollingBody(body, headingId) : undefined;
    }, [open, headingId]);

    function request(reason: "escape" | "close") {
        if (busy) return;
        onRequestClose?.(reason);
    }

    // Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on its
    // keydown has already kept cancel from firing.
    function handleCancel(event: SyntheticEvent<HTMLDialogElement>) {
        event.preventDefault();
        request("escape");
    }

    // Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the open prop the
    // source of truth: reopen until the caller says otherwise.
    function handleClose() {
        const element = dialog.current;
        if (open && element && !element.open) element.showModal();
    }

    return (
        <dialog
            ref={dialog}
            className={`record-editor-dialog ${className}`}
            aria-labelledby={`${uid}-heading`}
            aria-modal="true"
            aria-busy={busy ? "true" : undefined}
            data-placement={placement}
            onCancel={handleCancel}
            onClose={handleClose}
            {...rest}
        >
            <div className="record-editor-dialog-header">
                {createElement(
                    `h${headingLevel}`,
                    { className: "record-editor-dialog-heading", id: `${uid}-heading` },
                    heading,
                )}
                <button
                    className="record-editor-dialog-close"
                    type="button"
                    aria-label={closeLabel}
                    aria-disabled={busy ? "true" : undefined}
                    onClick={() => request("close")}
                >
                    {closeIcon ?? (
                        <svg
                            className="record-editor-dialog-close-icon"
                            viewBox="0 0 16 16"
                            width="1.05rem"
                            height="1.05rem"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M4 4l8 8M12 4l-8 8" />
                        </svg>
                    )}
                </button>
            </div>
            <div className="record-editor-dialog-body">{children}</div>
            {actions ? <div className="record-editor-dialog-actions">{actions}</div> : null}
        </dialog>
    );
}

export default RecordEditorDialog;
