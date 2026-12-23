// TimeoutDialog component
//
// A modal dialog warning users before session timeout (ported from the Svelte reference, tasks.md P14-T4). The
// <dialog> is always rendered and shown while `open`: as a real modal with showModal() (top layer, inert page, Tab
// trapped) where the browser has it, else with the open attribute. Focus returns to the opener when it closes.
//
// Props:
//   className — string, optional. Extra CSS class on the root.
//   label — string, optional. Accessible name via aria-label.
//   open — boolean, default false. Whether the dialog is shown. When the dialog closes itself (Escape, a
//     <form method="dialog">), onChange(false) reports it: set open false there, so the next warning opens it again.
//   dismissible — boolean, default true. When false, Escape does not close it, so the session is extended or ended
//     with one of its buttons.
//   onChange — (open: boolean) => void, optional. Called with false when the dialog closes itself.
//   children — ReactNode, required. The warning and its actions, supplied by the consumer.
//   ...restProps — spread onto the <dialog>.
//
// Accessibility:
//   - role="alertdialog": the time-out warning needs the user's response
//   - the consumer's actions (stay signed in, sign out) are inside the dialog
//
// Internationalization:
//   - No hardcoded strings: the label and all content are the consumer's

import React, { useRef } from "react";

import { popupTakesEscape, useModalDialog, useOpenProp } from "./Dialog";

export interface TimeoutDialogProps {
    className?: string;
    label?: string;
    /** Whether the dialog is shown. */
    open?: boolean;
    /** When false, Escape does not close it. */
    dismissible?: boolean;
    /** Called with false when the dialog closes itself, so the next warning can open it again. */
    onChange?: (value: boolean) => void;
    onCancel?: React.ReactEventHandler<HTMLDialogElement>;
    onClose?: React.ReactEventHandler<HTMLDialogElement>;
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function TimeoutDialog({
    className = "",
    label = undefined,
    open: openProp = false,
    dismissible = true,
    onChange,
    onCancel,
    onClose,
    children,
    ...restProps
}: TimeoutDialogProps) {
    const ref = useRef<HTMLDialogElement>(null);
    const [open, setOpen] = useOpenProp(openProp);
    useModalDialog(ref, open);

    // An open popup inside takes the first Escape (tasks.md P76-T4); without dismissible, Escape does nothing.
    function handleCancel(event: React.SyntheticEvent<HTMLDialogElement>) {
        if (event.target !== event.currentTarget) return;
        onCancel?.(event);
        if (!dismissible || popupTakesEscape(event.currentTarget)) event.preventDefault();
    }

    // Before, Escape closed the dialog and the app was not told, so a later warning, which set open true again, never
    // showed (tasks.md P86-T3). The close event comes late: a warning shown again meanwhile stays shown.
    function handleClose(event: React.SyntheticEvent<HTMLDialogElement>) {
        if (event.target !== event.currentTarget) return;
        onClose?.(event);
        if (!open || event.currentTarget.open) return;
        setOpen(false);
        onChange?.(false);
    }

    return (
        <dialog
            ref={ref}
            className={`timeout-dialog ${className}`}
            role="alertdialog"
            tabIndex={-1}
            aria-modal="true"
            aria-label={label || undefined}
            onCancel={handleCancel}
            onClose={handleClose}
            {...restProps}
        >
            {children}
        </dialog>
    );
}
