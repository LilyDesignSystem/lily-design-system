// TextAreaInput component
//
// A headless multi-line text input that wraps the native HTML <textarea>
// element. Used for comments, messages, descriptions, feedback, code input,
// and any scenario where users need to enter extended text content. Unlike
// a single-line TextInput, TextAreaInput provides a larger, scrollable text area
// that supports multiple lines.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label.
//   value — string, default "". Bindable text content; supports value + onChange.
//   rows — number, default undefined. Number of visible text rows.
//   required — boolean, default false. Whether the text-area-input is required.
//   disabled — boolean, default false. Whether the text-area-input is disabled.
//   autoResize — boolean, default false. Grow and shrink with the text: CSS field-sizing: content where the browser has
//     it, else the height is fitted to the text on each change and when the width changes; rows stays the smallest
//     height in the fallback. Sets data-auto-resize. Nothing runs while it is off (tasks.md P96-T53, as in Svelte).
//   ...restProps — additional HTML attributes spread onto the <textarea>.
//
// Syntax:
//   <TextAreaInput label="Comments" value={value} onChange={setValue} rows={5} />
//
// Examples:
//
//   <TextAreaInput label="Description" value={description} onChange={setDescription} required />
//
//
//   <TextAreaInput label="Notes" value={value} onChange={setValue} disabled={isReadOnly} />
//
// Keyboard:
//   - Tab: moves focus to and from the text-area-input (native behavior)
//   - Enter: inserts a new line (does not submit forms)
//   - All standard text editing keys function normally
//
// Accessibility:
//   - aria-label={label} provides an accessible name since no visible <label> is included
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on value
//   - Consumer can wrap with their own visible <label> element
//
// References:
//   - MDN text-area-input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input

import React, { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { warnMissingName } from "./dev-warning";

export interface TextAreaInputProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Current value. Bindable. */
    value?: string;
    /** Number of visible rows. */
    rows?: number;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Grow and shrink with the text (tasks.md P87-T16, P96-T53). Sets `data-auto-resize`. Off by default. */
    autoResize?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

// Fitted before paint, so the field never shows a frame at the old height; useEffect on the server, where neither runs.
const useBeforePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

function nativeFieldSizing(): boolean {
    return (
        typeof CSS !== "undefined" &&
        typeof CSS.supports === "function" &&
        CSS.supports("field-sizing", "content")
    );
}

// Physical height, because scrollHeight is physical.
function fit(node: HTMLTextAreaElement): void {
    node.style.height = "auto";
    const style = getComputedStyle(node);
    const borders =
        style.boxSizing === "border-box"
            ? // A computed border width is always a length, "0px" with no border.
              parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
            : 0;
    node.style.height = `${node.scrollHeight + borders}px`;
}

export default function TextAreaInput({
    className = "",
    label,
    value = "",
    rows = undefined,
    required = false,
    disabled = false,
    autoResize = false,
    onChange,
    ref: consumerRef,
    ...restProps
}: TextAreaInputProps) {
    warnMissingName("TextAreaInput", label, restProps["aria-label"], restProps["aria-labelledby"]);
    // The component's own ref, merged with a consumer's (React 19 passes ref as a prop).
    const element = useRef<HTMLTextAreaElement | null>(null);
    const setElement = useCallback(
        (node: HTMLTextAreaElement | null) => {
            element.current = node;
            if (typeof consumerRef === "function") consumerRef(node);
            else if (consumerRef && typeof consumerRef === "object")
                (consumerRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
        },
        [consumerRef],
    );

    // Auto-resize: native where it can be, otherwise fitted while it is on, and nothing at all while it is off.
    useBeforePaint(() => {
        const node = element.current;
        if (!node || !autoResize) return;
        if (nativeFieldSizing()) {
            node.style.setProperty("field-sizing", "content");
            return () => {
                node.style.removeProperty("field-sizing");
            };
        }
        fit(node);
        return () => {
            node.style.removeProperty("height");
        };
    }, [autoResize, value]);

    // A narrower field wraps more lines: refit when the width changes (not the height, which fit() itself changes).
    useEffect(() => {
        const node = element.current;
        if (!node || !autoResize || nativeFieldSizing() || typeof ResizeObserver === "undefined")
            return;
        let width = node.clientWidth;
        const observer = new ResizeObserver(() => {
            if (node.clientWidth === width) return;
            width = node.clientWidth;
            fit(node);
        });
        observer.observe(node);
        return () => observer.disconnect();
    }, [autoResize]);

    return (
        <textarea
            ref={setElement}
            className={`text-area-input ${className}`}
            aria-label={label}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            rows={rows}
            required={required}
            disabled={disabled}
            data-auto-resize={autoResize ? "" : undefined}
            {...restProps}
        ></textarea>
    );
}
