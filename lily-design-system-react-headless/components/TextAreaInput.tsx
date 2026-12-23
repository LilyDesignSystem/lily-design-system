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
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   rows — number, default undefined. Number of visible text rows.
//   required — boolean, default false. Whether the text-area-input is required.
//   disabled — boolean, default false. Whether the text-area-input is disabled.
//   autoResize — boolean, default false. Grow and shrink with the text: the height is fitted to it on each change and when
//     the width changes; rows stays the smallest height. Sets data-auto-resize. Nothing runs while it is off (tasks.md P96-T53, as in Svelte).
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

import React, { useEffect, useLayoutEffect, useRef } from "react";
import { attachAutoResize, attachFieldAutoResize, type AutoResize } from "./auto-resize";
import { useNameWarning } from "./name-warning";

export interface TextAreaInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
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

export default function TextAreaInput({
    className = "",
    label,
    value,
    rows = undefined,
    required = false,
    disabled = false,
    autoResize = false,
    onChange,
    ...restProps
}: TextAreaInputProps) {
    // The component's own ref; the warning's ref fills it and the consumer's.
    const element = useRef<HTMLTextAreaElement | null>(null);
    const setElement = useNameWarning<HTMLTextAreaElement>(
        "TextAreaInput",
        label,
        restProps,
        element,
    );

    // Auto-resize: fitted while it is on, and nothing at all while it is off.
    const controlled = value !== undefined;
    const resizer = useRef<AutoResize | null>(null);
    useBeforePaint(() => {
        if (!element.current || !autoResize) return;
        // Native editing and resetting a form can both change the text without a React render.
        const attached = controlled
            ? attachAutoResize(element.current)
            : attachFieldAutoResize(element.current);
        resizer.current = attached;
        return () => {
            attached.stop();
            resizer.current = null;
        };
    }, [autoResize, controlled]);
    useBeforePaint(() => resizer.current?.refit(), [value]);

    return (
        <textarea
            className={`text-area-input ${className}`}
            aria-label={label || undefined}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            rows={rows}
            required={required}
            disabled={disabled}
            data-auto-resize={autoResize ? "" : undefined}
            {...restProps}
            ref={setElement}
        ></textarea>
    );
}
