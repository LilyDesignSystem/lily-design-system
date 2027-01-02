// LightboxDialog component (Solid)
//
// A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for
// a gallery. While open it renders a native <dialog> opened with showModal() by this catalog's modal dialog helper, so
// the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only
// report: the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in
// right-to-left. See components/lightbox-dialog/AGENTS.md.

import type { JSX } from "@solidjs/web";
import { createSignal, omit, Show, createMemo } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { useModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

export interface LightboxDialogProps {
    class?: string;
    /** The dialog's name. */
    label: string;
    /** The close button's text. */
    closeLabel: string;
    /** The dialog is open. */
    open?: boolean;
    /** Called when the dialog closes itself (close button, Escape). */
    onChange?: (value: boolean) => void;
    /** A previous button with this text. */
    previousLabel?: string;
    /** A next button with this text. */
    nextLabel?: string;
    /** Show the previous picture. */
    onPrevious?: () => void;
    /** Show the next picture. */
    onNext?: () => void;
    /** The picture. */
    children: JSX.Element;
    /** The caption. */
    caption?: JSX.Element;
    [key: string]: unknown;
}

export default function LightboxDialog(props: LightboxDialogProps) {
    const p = withDefaults({ class: "" as const, open: false }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "closeLabel",
        "open",
        "onChange",
        "previousLabel",
        "nextLabel",
        "onPrevious",
        "onNext",
        "children",
        "caption",
    );
    warnMissingName("LightboxDialog", p.label, p["aria-label"], p["aria-labelledby"]);
    const [open, setOpen] = createSignal(createMemo(() => p.open));
    const ref: { current: HTMLDialogElement | null } = { current: null };

    // A real modal, by this catalog's one open-and-focus hook (Dialog's useModalDialog; tasks.md P50-T31).
    useModalDialog(ref, open);

    function dismiss() {
        setOpen(false);
        p.onChange?.(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
        if (event.defaultPrevented) return;
        if (event.key === "Escape") {
            event.preventDefault();
            dismiss();
            return;
        }
        // Alt, Ctrl and Meta arrows are the browser's (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
        const forward = (event.key === "ArrowRight") !== rtl;
        if (forward && p.nextLabel) {
            event.preventDefault();
            p.onNext?.();
        } else if (!forward && p.previousLabel) {
            event.preventDefault();
            p.onPrevious?.();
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
                    class={`lightbox-dialog ${p.class}`}
                    aria-label={p.label}
                    aria-modal="true"
                    tabindex={attr(-1)}
                    onKeyDown={handleKeyDown}
                    onCancel={handleCancel}
                    onClose={(event: Event) => {
                        // A dialog already taken out of the page closes late; ignore it (tasks.md P85-T20).
                        if ((event.currentTarget as Element).isConnected) dismiss();
                    }}
                    {...restProps}
                >
                    <button
                        type="button"
                        class="lightbox-dialog-close"
                        onClick={dismiss}
                    >
                        {p.closeLabel}
                    </button>
                    <figure class="lightbox-dialog-figure">
                        {p.children}
                        <Show when={p.caption}>
                            <figcaption class="lightbox-dialog-caption">{p.caption}</figcaption>
                        </Show>
                    </figure>
                    <Show when={p.previousLabel}>
                        <button
                            type="button"
                            class="lightbox-dialog-previous"
                            onClick={() => p.onPrevious?.()}
                        >
                            {p.previousLabel}
                        </button>
                    </Show>
                    <Show when={p.nextLabel}>
                        <button
                            type="button"
                            class="lightbox-dialog-next"
                            onClick={() => p.onNext?.()}
                        >
                            {p.nextLabel}
                        </button>
                    </Show>
                </dialog>
            )}
        </>
    );
}
