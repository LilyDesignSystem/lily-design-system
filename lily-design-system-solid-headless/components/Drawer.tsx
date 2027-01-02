// Drawer component
//
// A panel that slides in from an edge of the viewport, typically used for
// navigation menus, filters, or supplementary content. Renders conditionally
// based on the open state as a native <dialog> opened with showModal(), so it is
// really modal. The side prop indicates which edge via a
// data-side attribute for consumer positioning and animation styles.
//
// Props:
//   class — string, optional. CSS class name.
//   open — boolean, default false. Whether the drawer is visible; bindable.
//   label — string, required. Accessible name for the drawer.
//   side — "left" | "right" | "top" | "bottom", default "left". Edge the drawer enters from.
//   closeOnBackdrop — boolean, default false. A click on the backdrop closes it; a selection dragged out of it does not.
//   children — JSX.Element, required. Drawer content.
//   ...restProps — additional HTML attributes spread onto the <dialog>.
//
// Syntax:
//   <Drawer label="Nav" open={open} onChange={setOpen} side="left">Content</Drawer>
//
// Examples:
//
//   <Drawer label="Navigation" open={open} onChange={setOpen} side="left">
//     <nav>...</nav>
//   </Drawer>
//
//
//   <Drawer label="Filters" open={showFilters} onChange={setShowFilters} side="right">
//     <form>...</form>
//   </Drawer>
//
// Keyboard:
//   - Escape: closes the drawer (keydown or the native cancel event)
//   - Tab: stays inside while open (showModal())
//
// Accessibility:
//   - role="dialog" provided natively by the <dialog> element
//   - aria-label provides the accessible name
//   - aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
//   - focus moves inside on open and returns to the opener on close
//   - tabindex="-1" allows programmatic focus management
//   - data-side attribute conveys position for consumer styling
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses controlled on open for two-way state binding
//   - Drawer is removed from DOM when open is false
//   - Consumer uses data-side for positioning CSS
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

import type { JSX } from "@solidjs/web";
import { omit, createSignal, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { popupTakesEscape, useModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

export interface DrawerProps {
    class?: string;
    /** Accessible label for the dialog. */
    label: string;
    /** Whether the panel is open. Bindable. */
    open?: boolean;
    /** Edge the panel enters from. */
    side?: "left" | "right" | "top" | "bottom";
    /**
     * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box (tasks.md P85-T16).
     */
    closeOnBackdrop?: boolean;
    /** Panel content. */
    children: JSX.Element;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Drawer(props: DrawerProps) {
    const p = withDefaults(
        { class: "" as const, open: false, side: "left" as const, closeOnBackdrop: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "open",
        "side",
        "closeOnBackdrop",
        "onChange",
        "children",
    );
    warnMissingName("Drawer", p.label, p["aria-label"], p["aria-labelledby"]);
    const [open, setOpen] = createSignal(createMemo(() => p.open));
    const ref: { current: HTMLDialogElement | null } = { current: null };

    // Sync internal state when the prop changes externally.

    // A real modal, by this catalog's one open-and-focus hook (Dialog's useModalDialog; tasks.md P50-T31): showModal()
    // puts the <dialog> in the top layer, makes the page behind it inert and traps Tab, focus moves inside on open and
    // returns to the element that had it once the panel closes.
    useModalDialog(ref, open, undefined, undefined, () => {
        if (p.closeOnBackdrop) dismiss();
    });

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
            dismiss();
        }
    }

    function handleCancel(event: Event) {
        event.preventDefault();
        dismiss();
    }

    return (
        <>
            {open() && (
                <dialog
                    ref={(el) => (ref.current = el)}
                    class={`drawer ${p.class}`}
                    aria-label={p.label}
                    aria-modal="true"
                    tabindex={attr(-1)}
                    data-side={attr(p.side)}
                    onKeyDown={handleKeyDown}
                    onCancel={handleCancel}
                    onClose={(event: Event) => {
                        // A dialog already taken out of the page closes late; ignore it (tasks.md P85-T20).
                        if ((event.currentTarget as Element).isConnected) dismiss();
                    }}
                    {...restProps}
                >
                    {p.children}
                </dialog>
            )}
        </>
    );
}
