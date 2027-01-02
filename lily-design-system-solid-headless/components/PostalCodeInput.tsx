// PostalCodeInput component
//
// A headless text input for entering postal or ZIP codes with
// autocomplete="postal-code" for browser autofill support. It renders a native
// <input type="text"> (not type="number", since postal codes may contain letters
// or dashes) with a bindable value for two-way data binding. Commonly used in
// address forms, checkout flows, shipping calculators, and location-based inputs.
// Pairs with PostalCodeView for the Input/View pattern.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current postal code value; bindable with value + onChange.
//   required — boolean, default false. Whether the field is required.
//   disabled — boolean, default false. Whether the field is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <PostalCodeInput label="Postal code" value={value} onChange={setValue} />
//
// Examples:
//
//   <PostalCodeInput label="Postal code" value={value} onChange={setValue} />
//
//
//   <PostalCodeInput label="ZIP code" value={zipCode} onChange={setZipCode} required />
//
//
//   <PostalCodeInput label="Postcode" value={postcode} onChange={setPostcode} placeholder="SW1A 1AA" />
//
// Keyboard:
//   None beyond native input behavior — standard text editing keys
//   (typing, backspace, selection, clipboard-copy-button shortcuts) handled by the browser.
//
// Accessibility:
//   - aria-label provides an accessible name since no visible <label> is included
//   - autocomplete="postal-code" hints browser autofill for postal code fields
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//   - Consumer can pass pattern, placeholder, and maxlength via restProps for locale-specific formats
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses type="text" not type="number" to support alphanumeric postal codes
//   - Do not wrap in a <div> — renders a bare <input> element
//   - Do not add postal code validation — consumer handles format checking
//
// References:
//   - HTML autocomplete attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
//   - MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
export interface PostalCodeInputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Current value. Bindable. */
    value?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function PostalCodeInput(props: PostalCodeInputProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, required: false, disabled: false },
        props,
    );
    const restProps = omit(p, "class", "label", "value", "required", "disabled", "onChange");
    return (
        <input
            class={`postal-code-input ${p.class}`}
            type="text"
            aria-label={p.label || undefined}
            autocomplete="postal-code"
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
