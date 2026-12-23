// ClipboardCopyButton component
//
// A headless button that copies specified text to the system clipboard
// using the Clipboard API. It tracks a `copied` state that automatically
// resets after `duration` (2 seconds) and exposes it via a `data-copied` attribute for
// CSS-based feedback. Commonly used for copy-to-clipboard buttons on code
// snippets, URLs, or shareable content.
//
// Props:
//   class — string, optional. CSS class name.
//   text — string, required unless copy is given. The text to copy to the clipboard.
//   copy — () => string | Promise<string>, default undefined. Returns the text at click time; wins over text.
//   fallback — HTMLElement, default undefined. Its text is selected when the copy fails.
//   duration — number, default 2000. Milliseconds data-copied stays "true".
//   label — string, required. Accessible label for the copy button via aria-label.
//   onSuccess — () => void, default undefined. Callback invoked after a successful copy.
//   onError — (error: unknown) => void, default undefined. Callback invoked if the copy fails.
//   children — JSX.Element, default undefined. Optional custom button content.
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

import type { JSX } from "@solidjs/web";
import { omit, createSignal, onCleanup } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";
import { createClipboardCopy } from "./clipboard-copy";
import { selectText } from "./select-text";

export interface ClipboardCopyButtonProps {
    class?: string;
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
    /** Prevent the click to cancel the copy. */
    onClick?: JSX.EventHandlerUnion<HTMLButtonElement, MouseEvent>;
    /** Callback on successful copy */
    onSuccess?: () => void;
    /** Callback on failed copy */
    onError?: (error: unknown) => void;
    /** Optional button content (defaults to empty) */
    children?: JSX.Element;
    [key: string]: unknown;
}

export default function ClipboardCopyButton(props: ClipboardCopyButtonProps) {
    const p = withDefaults({ class: "" as const, duration: 2000 }, props);
    const restProps = omit(
        p,
        "class",
        "text",
        "copy",
        "fallback",
        "duration",
        "label",
        "onClick",
        "onSuccess",
        "onError",
        "children",
    );
    warnMissingName("ClipboardCopyButton", p.label, p["aria-label"], p["aria-labelledby"]);
    const [copied, setCopied] = createSignal(false);

    const clipboard = createClipboardCopy(setCopied);
    onCleanup(clipboard.cancel);

    const handleClick: JSX.EventHandler<HTMLButtonElement, MouseEvent> = (event) => {
        if (event.currentTarget.matches(':disabled, [aria-disabled="true"]')) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        const click = p.onClick;
        if (typeof click === "function") click(event);
        else if (click) click[0](click[1], event);
        if (event.defaultPrevented) return;
        return clipboard.copy({
            source: () => (p.copy ? p.copy() : p.text),
            duration: p.duration,
            success: p.onSuccess,
            failure: p.onError,
            fallback: () => {
                if (p.fallback) selectText(p.fallback);
            },
        });
    };

    return (
        <button
            class={`clipboard-copy-button ${p.class}`}
            type="button"
            aria-label={p.label}
            data-copied={attr(copied())}
            onClick={handleClick}
            {...restProps}
        >
            {p.children && <>{p.children}</>}
        </button>
    );
}
