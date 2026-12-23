// ColorInput component
//
// A headless color input wrapping the native HTML <input type="color"> element.
// It provides a browser-native color picker with accessible labelling via aria-label.
// The value is always a hex color string (e.g., "#ff0000"). Useful in settings panels,
// theme editors, or any interface where users need to select a color.
//
// Props:
//   className — string, optional. CSS class name.
//   value — string, default "#000000". Current hex color string; bindable via value + onChange.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   disabled — boolean, default false. Whether the input is disabled.
//   name — string, default undefined. Form field name.
//   id — string, default undefined. Element ID.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <ColorInput label="Background color" value={color} onChange={setColor} />
//
// Examples:
//
//   <ColorInput label="Text color" value={textColor} onChange={setTextColor} disabled name="text_color" />
//
// Keyboard:
//   - None — keyboard behavior is provided by the browser-native color input
//
// Accessibility:
//   - aria-label provides an accessible name since native color inputs have no visible label
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Renders a bare <input type="color"> with no wrapper element
//
// References:
//   - MDN <input type="color">: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/color

import React from "react";
import { resolveLabel } from "./resolve-label";

export interface ColorInputProps {
    className?: string;
    value?: string;
    /** Initial value for a native control when value is omitted. */
    defaultValue?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    disabled?: boolean;
    name?: string;
    id?: string;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function ColorInput({
    className = "",
    value,
    defaultValue = "#000000",
    label,
    disabled = false,
    name = undefined,
    id = undefined,
    onChange,
    ...restProps
}: ColorInputProps) {
    return (
        <input
            className={`color-input ${className}`}
            value={value}
            defaultValue={value === undefined ? defaultValue : undefined}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            name={name}
            id={id}
            {...restProps}
            type="color"
            aria-label={resolveLabel(label, restProps["aria-label"])}
        />
    );
}
