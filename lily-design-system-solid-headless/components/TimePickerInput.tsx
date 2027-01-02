// TimePickerInput component
//
// A headless time picker that wraps a native <input type="time"> element,
// allowing users to select a specific time of day. Often used alongside date
// pickers in forms, scheduling tools, or booking systems. The native input
// handles 12-hour/24-hour format based on the browser locale. Supports
// two-way data binding and standard form validation attributes.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current time value in HH:MM format; bindable with value + onChange.
//   required — boolean, default false. Whether a value is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <TimePickerInput label="Appointment time" value={value} onChange={setValue} />
//
// Examples:
//
//   <TimePickerInput label="Departure time" value={value} onChange={setValue} required />
//
// Keyboard:
//   - Tab: move focus to/from the time input
//   - ArrowUp/ArrowDown: increment/decrement the focused time segment
//   - ArrowLeft/ArrowRight: move between time segments
//
// Accessibility:
//   - aria-label={label} provides an accessible name for the time input
//
// Internationalization:
//   - The label prop accepts any translated string
//   - Time format is locale-dependent via native browser behavior
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on value
//
// References:
//   - MDN input type="time": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { nameWarning } from "./name-warning";
import { liveValue } from "./live-value";

export interface TimePickerInputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    value?: string;
    required?: boolean;
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function TimePickerInput(props: TimePickerInputProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, required: false, disabled: false },
        props,
    );
    const restProps = omit(p, "class", "label", "value", "required", "disabled", "onChange");
    const showValue = liveValue(() => (props.value === undefined ? undefined : p.value));
    return (
        <input
            class={`time-picker-input ${p.class}`}
            type="time"
            aria-label={p.label || undefined}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
            ref={[
                nameWarning("TimePickerInput", p),
                showValue,
                (restProps as { ref?: (element: HTMLInputElement) => void }).ref,
            ]}
        />
    );
}
