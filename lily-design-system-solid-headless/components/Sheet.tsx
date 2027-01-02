// Sheet component
//
// A headless sliding panel overlay that appears from an edge of the viewport,
// functioning as a modal dialog (a native <dialog> opened with showModal()). Conditionally rendered based on the open state,
// with Escape key to dismiss. Commonly used for navigation menus, settings panels,
// detail views, or filter interfaces that slide in from the top, right, bottom, or left.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible label for the sheet dialog via aria-label.
//   open — boolean, default false. Whether the sheet is visible; controlled via open + onChange.
//   side — "left" | "right" | "top" | "bottom", default "right". Which edge the sheet appears from.
//   children — JSX.Element, required. Content to render inside the sheet.
//   ...restProps — additional HTML attributes spread onto the <dialog>.
//
// Syntax:
//   <Sheet label="Settings" open={open} onChange={setOpen} side="right">
//     <p>Sheet content</p>
//   </Sheet>
//
// Examples:
//
//   <Sheet label="Navigation" open={navOpen} onChange={setNavOpen} side="left">
//     <nav><a href="/">Home</a></nav>
//   </Sheet>
//
//
//   <Sheet label="Actions" open={actionsOpen} onChange={setActionsOpen} side="bottom">
//     <button>Share</button>
//     <button>Delete</button>
//   </Sheet>
//
// Keyboard:
//   - Escape: closes the sheet (keydown or the native cancel event)
//   - Tab: stays inside while open (showModal())
//
// Accessibility:
//   - role="dialog" provided natively by the <dialog> element
//   - aria-label provides an accessible name for the dialog
//   - aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
//   - focus moves inside on open and returns to the opener on close
//   - tabindex="-1" allows programmatic focus on the dialog container
//   - data-side attribute exposes the side for CSS targeting
//
// Internationalization:
//   - The label prop externalizes the accessible label string
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Open uses controlled state via open + onChange
//   - Focus trapping comes from showModal() (open-attribute fallback where it is missing, e.g. jsdom);
//     consumer implements slide-in animations via CSS
//   - Completely removed from DOM when closed ({open && ...})
//
// References:
//   - WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

import type { JSX } from "@solidjs/web";
import { omit, createSignal, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { popupTakesEscape, useModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

export interface SheetProps {
    class?: string;
    /** Accessible label for the dialog. */
    label: string;
    /** Whether the panel is open. Bindable. */
    open?: boolean;
    /** Edge the panel enters from. */
    side?: "left" | "right" | "top" | "bottom";
    /** Panel content. */
    children: JSX.Element;
    /** Callback when open changes. */
    onChange?: (value: boolean) => void;
    [key: string]: unknown;
}

export default function Sheet(props: SheetProps) {
    const p = withDefaults({ class: "" as const, open: false, side: "right" as const }, props);
    const restProps = omit(p, "class", "label", "open", "side", "onChange", "children");
    warnMissingName("Sheet", p.label, p["aria-label"], p["aria-labelledby"]);
    const [open, setOpen] = createSignal(createMemo(() => p.open));
    const ref: { current: HTMLDialogElement | null } = { current: null };

    // Sync internal state when the prop changes externally.

    // A real modal, by this catalog's one open-and-focus hook (Dialog's useModalDialog; tasks.md P50-T31): showModal()
    // puts the <dialog> in the top layer, makes the page behind it inert and traps Tab, focus moves inside on open and
    // returns to the element that had it once the panel closes.
    useModalDialog(ref, open);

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
                    class={`sheet ${p.class}`}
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
