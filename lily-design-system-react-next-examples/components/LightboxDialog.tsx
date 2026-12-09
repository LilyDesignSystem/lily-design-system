// LightboxDialog component (React)
//
// A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for
// a gallery. While open it renders a native <dialog> opened with showModal() by this catalog's modal dialog helper, so
// the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only
// report: the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in
// right-to-left. See components/lightbox-dialog/AGENTS.md.

import React, { useEffect, useRef, useState } from "react";
import { useModalDialog } from "./Dialog";
import { warnMissingName } from "./dev-warning";

export interface LightboxDialogProps {
    className?: string;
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
    children: React.ReactNode;
    /** The caption. */
    caption?: React.ReactNode;
    [key: string]: unknown;
}

export default function LightboxDialog({
    className = "",
    label,
    closeLabel,
    open: openProp = false,
    onChange,
    previousLabel = undefined,
    nextLabel = undefined,
    onPrevious = undefined,
    onNext = undefined,
    children,
    caption = undefined,
    ...restProps
}: LightboxDialogProps) {
    warnMissingName("LightboxDialog", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [open, setOpen] = useState(openProp);
    const ref = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        setOpen(openProp);
    }, [openProp]);

    // A real modal, by this catalog's one open-and-focus hook (Dialog's useModalDialog; tasks.md P50-T31).
    useModalDialog(ref, open);

    function dismiss() {
        setOpen(false);
        onChange?.(false);
    }

    function handleKeyDown(event: React.KeyboardEvent) {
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
        if (forward && nextLabel) {
            event.preventDefault();
            onNext?.();
        } else if (!forward && previousLabel) {
            event.preventDefault();
            onPrevious?.();
        }
    }

    function handleCancel(event: React.SyntheticEvent) {
        event.preventDefault();
        dismiss();
    }

    return (
        <>
            {open && (
                <dialog
                    ref={ref}
                    className={`lightbox-dialog ${className}`}
                    aria-label={label}
                    aria-modal="true"
                    tabIndex={-1}
                    onKeyDown={handleKeyDown}
                    onCancel={handleCancel}
                    onClose={dismiss}
                    {...restProps}
                >
                    <button
                        type="button"
                        className="lightbox-dialog-close"
                        onClick={dismiss}
                    >
                        {closeLabel}
                    </button>
                    <figure className="lightbox-dialog-figure">
                        {children}
                        {caption ? (
                            <figcaption className="lightbox-dialog-caption">{caption}</figcaption>
                        ) : null}
                    </figure>
                    {previousLabel ? (
                        <button
                            type="button"
                            className="lightbox-dialog-previous"
                            onClick={() => onPrevious?.()}
                        >
                            {previousLabel}
                        </button>
                    ) : null}
                    {nextLabel ? (
                        <button
                            type="button"
                            className="lightbox-dialog-next"
                            onClick={() => onNext?.()}
                        >
                            {nextLabel}
                        </button>
                    ) : null}
                </dialog>
            )}
        </>
    );
}
