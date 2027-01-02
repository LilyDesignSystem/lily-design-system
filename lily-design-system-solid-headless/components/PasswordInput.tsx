// PasswordInput component
//
// A headless password field using the native HTML <input type="password">
// element. It renders a single input that obscures the entered text. Unlike
// PasswordInputOrTextInputDiv, this component does not include a show/hide toggle — it
// is a simple, single-element password input. Includes autocomplete support
// for browser password manager integration.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current password value; bindable with value + onChange.
//   autocomplete — string, default "current-password". Autocomplete hint for browser password managers.
//   required — boolean, default false. Whether the field must be filled before form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   onChange — function, optional. Callback when value changes.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <PasswordInput label="Password" value={value} onChange={setValue} />
//
// Examples:
//
//   <PasswordInput label="Password" value={value} onChange={setValue} />
//
//
//   <PasswordInput label="New password" value={value} onChange={setValue} autocomplete="new-password" />
//
//
//   <PasswordInput label="Mot de passe" value={value} onChange={setValue} required />
//
// Keyboard:
//   - Tab: moves focus to the input (standard behavior)
//   - Enter: submits the containing form (standard input behavior)
//
// Accessibility:
//   - aria-label provides the accessible name since there is no visible <label> element
//   - autocomplete="current-password" enables browser password manager integration
//   - Native <input type="password"> provides built-in text obscuring
//
// Internationalization:
//   - The label prop externalizes the accessible name for localization
//   - No other hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value uses controlled pattern with value + onChange
//   - No visible <label> element — relies on aria-label
//
// References:
//   - MDN input type="password": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface PasswordInputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Current value. Bindable. */
    value?: string;
    /** Autocomplete hint. */
    autocomplete?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function PasswordInput(props: PasswordInputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            autocomplete: "current-password" as const,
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
        "autocomplete",
        "required",
        "disabled",
        "onChange",
    );
    return (
        <input
            class={`password-input ${p.class}`}
            type="password"
            aria-label={p.label || undefined}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            autocomplete={p.autocomplete}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
