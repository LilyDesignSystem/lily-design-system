// Input component
//
// A foundational form input component for text entry with accessible labeling and
// two-way value binding. Renders a native <input> element supporting various HTML
// input types such as text, email, password, number, search, and more. Provides
// required and disabled attributes and spreads additional props for full consumer control.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
//   value — string, default "". Bindable current input value via value + onChange.
//   type — string, default "text". HTML input type attribute (e.g., "text", "email", "password", "number").
//   required — boolean, default false. Whether the input is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the input element.
//
// Syntax:
//   <Input label="Search" value={value} onChange={setValue} />
//
// Examples:
//
//   <Input label="Search" value={value} onChange={setValue} />
//
//
//   <Input label="Name" value={value} onChange={setValue} type="text" required />
//
//
//   <Input label="Email address" value={value} onChange={setValue} type="email" required disabled={isSubmitting} />
//
// Keyboard:
//   - Tab: Focus the input (native browser behavior)
//   - Standard text editing keys are supported natively
//
// Accessibility:
//   - aria-label provides an accessible name since there is no built-in visible <label> element
//   - Consumer can add aria-describedby for linked hint text
//
// Internationalization:
//   - The label prop allows localized accessible names; no hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses controlled for two-way binding of the input text
//   - Consumer can pass placeholder, maxlength, pattern, etc. via restProps
//
// References:
//   - MDN Input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface InputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    value?: string;
    type?: string;
    required?: boolean;
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function Input(props: InputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            type: "text" as const,
            required: false,
            disabled: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "type",
        "required",
        "disabled",
        "onChange",
    );
    return (
        <input
            class={`input ${p.class}`}
            type={p.type}
            aria-label={p.label || undefined}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
