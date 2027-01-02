// TimeoutDialog component
//
// A modal dialog warning users before session timeout (ported from the Svelte reference, tasks.md P14-T4). The
// <dialog> is always rendered and shown while `open`: as a real modal with showModal() (top layer, inert page, Tab
// trapped) where the browser has it, else with the open attribute. Focus returns to the opener when it closes.
//
// Props:
//   class — string, optional. Extra CSS class on the root.
//   label — string, optional. Accessible name via aria-label.
//   open — boolean, default false. Whether the dialog is shown. When the dialog closes itself (Escape, a
//     <form method="dialog">), onChange(false) reports it: set open false there, so the next warning opens it again.
//   dismissible — boolean, default true. When false, Escape does not close it, so the session is extended or ended
//     with one of its buttons.
//   onChange — (open: boolean) => void, optional. Called with false when the dialog closes itself.
//   children — JSX.Element, required. The warning and its actions, supplied by the consumer.
//   ...restProps — spread onto the <dialog>.
//
// Accessibility:
//   - role="alertdialog": the time-out warning needs the user's response
//   - the consumer's actions (stay signed in, sign out) are inside the dialog
//
// Internationalization:
//   - No hardcoded strings: the label and all content are the consumer's

import type { JSX } from "@solidjs/web";
import { createSignal, omit, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { popupTakesEscape, useModalDialog } from "./Dialog";

export interface TimeoutDialogProps {
    class?: string;
    label?: string;
    /** Whether the dialog is shown. */
    open?: boolean;
    /** When false, Escape does not close it. */
    dismissible?: boolean;
    /** Called with false when the dialog closes itself, so the next warning can open it again. */
    onChange?: (value: boolean) => void;
    onCancel?: (event: Event) => void;
    onClose?: (event: Event) => void;
    children: JSX.Element;
    [key: string]: unknown;
}

export default function TimeoutDialog(props: TimeoutDialogProps) {
    const p = withDefaults({ class: "" as const, open: false, dismissible: true }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "open",
        "dismissible",
        "onChange",
        "onCancel",
        "onClose",
        "children",
    );
    const ref: { current: HTMLDialogElement | null } = { current: null };
    const [open, setOpen] = createSignal(createMemo(() => p.open));
    useModalDialog(ref, open);

    // An open popup inside takes the first Escape (tasks.md P76-T4); without dismissible, Escape does nothing.
    function handleCancel(event: Event) {
        p.onCancel?.(event);
        if (!p.dismissible || popupTakesEscape(event.currentTarget as Element))
            event.preventDefault();
    }

    // Before, Escape closed the dialog and the app was not told, so a later warning, which set open true again, never
    // showed (tasks.md P86-T3). The close event comes late: a warning shown again meanwhile stays shown.
    function handleClose(event: Event) {
        p.onClose?.(event);
        if (!open() || (event.currentTarget as HTMLDialogElement).open) return;
        setOpen(false);
        p.onChange?.(false);
    }

    return (
        <dialog
            ref={(el) => (ref.current = el)}
            class={`timeout-dialog ${p.class}`}
            role="alertdialog"
            aria-modal="true"
            aria-label={p.label || undefined}
            onCancel={handleCancel}
            onClose={handleClose}
            {...restProps}
        >
            {p.children}
        </dialog>
    );
}
