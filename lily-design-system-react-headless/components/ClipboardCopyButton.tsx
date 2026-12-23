// ClipboardCopyButton component
//
// A headless button that copies specified text to the system clipboard
// using the Clipboard API. It tracks a `copied` state that automatically
// resets after `duration` (2 seconds) and exposes it via a `data-copied` attribute for
// CSS-based feedback. Commonly used for copy-to-clipboard buttons on code
// snippets, URLs, or shareable content.
//
// Props:
//   className — string, optional. CSS class name.
//   text — string, required unless copy is given. The text to copy to the clipboard.
//   copy — () => string | Promise<string>, default undefined. Returns the text at click time; wins over text.
//   fallback — HTMLElement, default undefined. Its text is selected when the copy fails.
//   duration — number, default 2000. Milliseconds data-copied stays "true".
//   label — string, required. Accessible label for the copy button via aria-label.
//   onClick — optional. Prevent the click to cancel copying.
//   onSuccess — () => void, default undefined. Callback invoked after a successful copy.
//   onError — (error: unknown) => void, default undefined. Callback invoked if the copy fails.
//   children — ReactNode, default undefined. Optional custom button content.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <ClipboardCopyButton text="https://example.com" label="Copy link" />
//
// Examples:
//
//   <ClipboardCopyButton text={code} label="Copy code" onSuccess={handleCopied}>
//     Copy to clipboard
//   </ClipboardCopyButton>
//
// Keyboard:
//   - Enter: Activate the copy button (native button behavior)
//   - Space: Activate the copy button (native button behavior)
//
// Accessibility:
//   - Implicit button role from the <button> element
//   - aria-label describes the copy action for screen readers
//   - data-copied attribute reflects "true" or "false" for CSS-based visual feedback
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - Button content is provided through the children prop
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - The copied state auto-resets after `duration` (2 seconds) via setTimeout
//   - Consumer can use [data-copied="true"] CSS selector for feedback styling
//
// References:
//   - Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText

import React, { useLayoutEffect, useRef, useState } from "react";
import { warnMissingName } from "./dev-warning";
import { selectText } from "./select-text";

export interface ClipboardCopyButtonProps {
    className?: string;
    /** The text to copy to the clipboard; required unless `copy` is given */
    text?: string;
    /** Returns the text to copy at click time, after any work it needs (wins over `text`; tasks.md P85-T9) */
    copy?: () => string | Promise<string>;
    /** An element whose text is selected for a manual copy when the copy fails */
    fallback?: HTMLElement | null;
    /** Milliseconds `data-copied` stays "true" after a copy (default 2000) */
    duration?: number;
    /** Accessible label for the copy button */
    label: string;
    /** Called before copying. Prevent the click to cancel this request. */
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    /** Callback on successful copy */
    onSuccess?: () => void;
    /** Callback on failed copy */
    onError?: (error: unknown) => void;
    /** Optional button content (defaults to empty) */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function ClipboardCopyButton({
    className = "",
    text = undefined,
    copy = undefined,
    fallback = undefined,
    duration = 2000,
    label,
    onClick,
    onSuccess = undefined,
    onError = undefined,
    children,
    ...restProps
}: ClipboardCopyButtonProps) {
    warnMissingName(
        "ClipboardCopyButton",
        label,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const [copied, setCopied] = useState(false);
    const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const request = useRef(0);
    useLayoutEffect(() => {
        return () => {
            request.current++;
            clearTimeout(timer.current);
        };
    }, []);

    async function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
        if (event.currentTarget.matches(':disabled, [aria-disabled="true"]')) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        onClick?.(event);
        if (event.defaultPrevented) return;

        const current = ++request.current;
        clearTimeout(timer.current);
        setCopied(false);
        try {
            // Keep synchronous values in the click handler. A slow provider must never
            // overwrite a newer copy or start a write after the button is gone.
            const source = copy ? copy() : text;
            const content = typeof source === "string" ? source : await source;
            if (current !== request.current) return;
            if (typeof content !== "string") {
                throw new TypeError(
                    "ClipboardCopyButton requires text or a copy function returning text",
                );
            }
            await navigator.clipboard.writeText(content);
        } catch (error) {
            if (current !== request.current) return;
            if (fallback) selectText(fallback);
            onError?.(error);
            return;
        }
        // An in-flight clipboard write cannot be cancelled. Only the latest click
        // owns the feedback, including its reset timer.
        if (current !== request.current) return;
        setCopied(true);
        timer.current = setTimeout(() => setCopied(false), duration);
        onSuccess?.();
    }

    return (
        <button
            className={`clipboard-copy-button ${className}`}
            type="button"
            aria-label={label}
            data-copied={copied}
            onClick={handleClick}
            {...restProps}
        >
            {children}
        </button>
    );
}
