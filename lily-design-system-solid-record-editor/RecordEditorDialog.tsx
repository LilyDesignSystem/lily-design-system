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
//   closeIcon — JSX.Element. Replaces the close button's bundled icon.
//   children — JSX.Element, REQUIRED. The body.
//   actions — JSX.Element. A footer of actions outside the body.
//   class, ...rest — onto the <dialog>.
//
// Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
// body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
//
// Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
// clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
// dialog from seeing it.

import type { JSX } from "@solidjs/web";
import { createEffect, createUniqueId, omit, untrack } from "solid-js";
import { firstField, watchScrollingBody } from "./dialog-body";

export interface RecordEditorDialogProps {
    open?: boolean;
    heading: string;
    headingLevel?: 2 | 3 | 4 | 5 | 6;
    closeLabel: string;
    placement?: "center" | "side";
    busy?: boolean;
    onRequestClose?: (reason: "escape" | "close") => void;
    opener?: HTMLElement | null;
    returnFocus?: () => HTMLElement | null | undefined;
    closeIcon?: JSX.Element;
    children: JSX.Element;
    actions?: JSX.Element;
    class?: string;
    [key: string]: unknown;
}

export function RecordEditorDialog(props: RecordEditorDialogProps) {
    const rest = omit(
        props,
        "open",
        "heading",
        "headingLevel",
        "closeLabel",
        "placement",
        "busy",
        "onRequestClose",
        "opener",
        "returnFocus",
        "closeIcon",
        "children",
        "actions",
        "class",
    );
    const uid = `record-editor-dialog-${createUniqueId()}`;
    let dialog: HTMLDialogElement | undefined;
    let previous: HTMLElement | null = null;

    createEffect(
        () => props.open ?? false,
        (open) => {
            const element = dialog;
            if (!element) return;
            if (open && !element.open) {
                // In Safari a clicked button does not take focus, so the active element can be <body>: no real
                // opener, and the returnFocus fallback is used instead.
                const active = document.activeElement;
                previous =
                    untrack(() => props.opener) ??
                    (active instanceof HTMLElement && active !== document.body ? active : null);
                element.showModal();
                // The first field of the body, not the close button: the person opened the editor to type. An
                // element with autofocus wins, as it does natively.
                firstField(element)?.focus();
            } else if (!open && element.open) {
                element.close();
                const target = previous?.isConnected
                    ? previous
                    : untrack(() => props.returnFocus)?.();
                previous = null;
                target?.focus();
            }
        },
    );

    createEffect(
        () => props.open ?? false,
        (open) => {
            const body = dialog?.querySelector<HTMLElement>(".record-editor-dialog-body");
            return open && body ? watchScrollingBody(body, `${uid}-heading`) : undefined;
        },
    );

    function request(reason: "escape" | "close") {
        if (props.busy) return;
        props.onRequestClose?.(reason);
    }

    const heading = () => {
        const attrs = { class: "record-editor-dialog-heading", id: `${uid}-heading` };
        switch (props.headingLevel ?? 2) {
            case 3:
                return <h3 {...attrs}>{props.heading}</h3>;
            case 4:
                return <h4 {...attrs}>{props.heading}</h4>;
            case 5:
                return <h5 {...attrs}>{props.heading}</h5>;
            case 6:
                return <h6 {...attrs}>{props.heading}</h6>;
            default:
                return <h2 {...attrs}>{props.heading}</h2>;
        }
    };

    return (
        <dialog
            ref={(element) => (dialog = element)}
            class={`record-editor-dialog ${props.class ?? ""}`}
            aria-labelledby={`${uid}-heading`}
            aria-modal="true"
            aria-busy={props.busy ? "true" : undefined}
            data-placement={props.placement ?? "center"}
            // Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on
            // its keydown has already kept cancel from firing.
            onCancel={(event) => {
                event.preventDefault();
                request("escape");
            }}
            // Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the open
            // prop the source of truth: reopen until the caller says otherwise.
            onClose={() => {
                if (props.open && dialog && !dialog.open) dialog.showModal();
            }}
            {...rest}
        >
            <div class="record-editor-dialog-header">
                {heading()}
                <button
                    class="record-editor-dialog-close"
                    type="button"
                    aria-label={props.closeLabel}
                    aria-disabled={props.busy ? "true" : undefined}
                    onClick={() => request("close")}
                >
                    {props.closeIcon ?? (
                        <svg
                            class="record-editor-dialog-close-icon"
                            viewBox="0 0 16 16"
                            width="1.05rem"
                            height="1.05rem"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="1.6"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                            aria-hidden="true"
                            {...{ focusable: "false" }}
                        >
                            <path d="M4 4l8 8M12 4l-8 8" />
                        </svg>
                    )}
                </button>
            </div>
            <div class="record-editor-dialog-body">{props.children}</div>
            {props.actions ? <div class="record-editor-dialog-actions">{props.actions}</div> : null}
        </dialog>
    );
}

export default RecordEditorDialog;
