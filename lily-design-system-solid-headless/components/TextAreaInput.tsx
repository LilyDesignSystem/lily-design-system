// TextAreaInput component
//
// A headless multi-line text input that wraps the native HTML <textarea>
// element. Used for comments, messages, descriptions, feedback, code input,
// and any scenario where users need to enter extended text content. Unlike
// a single-line TextInput, TextAreaInput provides a larger, scrollable text area
// that supports multiple lines.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Bindable text content; supports value + onChange.
//   rows — number, default undefined. Number of visible text rows.
//   required — boolean, default false. Whether the text-area-input is required.
//   disabled — boolean, default false. Whether the text-area-input is disabled.
//   autoResize — boolean, default false. Grow and shrink with the text; rows stays the smallest
//     height. Sets data-auto-resize. Nothing runs while it is off (tasks.md P87-T16).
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

import { createEffect, omit } from "solid-js";
import { followed } from "./followed";
import { attachAutoResize, type AutoResize } from "./auto-resize";
import { withDefaults } from "./defaults";
import { nameWarning } from "./name-warning";

export interface TextAreaInputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Current value. Bindable. */
    value?: string;
    /** Number of visible rows. */
    rows?: number;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Grow and shrink with the text (tasks.md P87-T16). `rows` stays the smallest height. Sets `data-auto-resize`. Off by default. */
    autoResize?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function TextAreaInput(props: TextAreaInputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            required: false,
            disabled: false,
            autoResize: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "rows",
        "required",
        "disabled",
        "autoResize",
        "onChange",
    );
    const warn = nameWarning("TextAreaInput", p);
    let node!: HTMLTextAreaElement;
    let resizer: AutoResize | undefined;
    createEffect(
        followed(() => p.autoResize),
        (on) => {
            if (!on) return;
            const attached = attachAutoResize(node);
            resizer = attached;
            return () => {
                attached.stop();
                resizer = undefined;
            };
        },
    );
    createEffect(
        followed(() => p.value),
        () => resizer?.refit(),
    );
    return (
        <textarea
            ref={(el: HTMLTextAreaElement) => {
                node = el;
                warn(el);
            }}
            class={`text-area-input ${p.class}`}
            aria-label={p.label || undefined}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            rows={p.rows}
            required={p.required}
            disabled={p.disabled}
            data-auto-resize={p.autoResize ? "" : undefined}
            {...restProps}
        ></textarea>
    );
}
