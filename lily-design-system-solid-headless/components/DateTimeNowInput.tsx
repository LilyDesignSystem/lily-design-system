// DateTimeNowInput component
//
// A headless component that wraps a native <input type="date">, <input type="time">,
// and <button type="button"> inside a <div>. The "Now" button sets both inputs to the
// current local date and time when clicked. Useful for event logging, timestamping,
// incident reporting, and any scenario where users need to quickly capture the current
// date and time or manually enter a specific date and time.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name for the wrapper group via aria-label.
//   dateLabel — string, required. Accessible name for the date input via aria-label.
//   timeLabel — string, required. Accessible name for the time input via aria-label.
//   nowLabel — string, required. Accessible label and text for the "Now" button.
//   The three come from the locale-translations packs: dateTimeNowInputLabels(pack).
//   dateValue — string, default "". Current date value (format: YYYY-MM-DD).
//   timeValue — string, default "". Current time value (format: HH:mm).
//   onDateChange — callback when date value changes.
//   onTimeChange — callback when time value changes.
//   required — boolean, default false. Whether the inputs are required.
//   disabled — boolean, default false. Whether the inputs and button are disabled.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <DateTimeNowInput label="Event time" {...dateTimeNowInputLabels(en)} dateValue={date} timeValue={time} onDateChange={setDate} onTimeChange={setTime} />
//
// Examples:
//   <DateTimeNowInput label="Event time" {...dateTimeNowInputLabels(en)} dateValue={date} timeValue={time} onDateChange={setDate} onTimeChange={setTime} />
//
//   <DateTimeNowInput label="Heure" dateLabel="Date" timeLabel="Heure" nowLabel="Maintenant" dateValue={date} timeValue={time} onDateChange={setDate} onTimeChange={setTime} />
//
// Keyboard:
//   - Tab: Moves focus between the date input, time input, and "Now" button
//   - Enter/Space on the "Now" button: Sets both inputs to the current date and time
//   - Arrow keys: Navigate within the date and time picker fields (native browser behavior)
//
// Accessibility:
//   - role="group" on the wrapper with aria-label for grouping
//   - aria-label on the date input provides the accessible name
//   - aria-label on the time input provides the accessible name
//   - aria-label on the "Now" button describes its purpose
//
// Internationalization:
//   - The label, dateLabel, timeLabel, and nowLabel props are the only user-facing strings
//   - No default labels: a missing one leaves its control unnamed rather than in English.
//     dateTimeNowInputLabels(pack) from the locale-translations package gives all three in 64 locales.
//   - No other hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - restProps spread onto the wrapper <div>, not the inputs
//
// References:
//   - MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date
//   - MDN time input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/time

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { liveValue } from "./live-value";

export interface DateTimeNowInputProps {
    class?: string;
    label?: string;
    /** Accessible name of the date input (required; dateTimeNowInputLabels(pack) gives it). */
    dateLabel: string;
    /** Accessible name of the time input (required). */
    timeLabel: string;
    /** Text and accessible name of the Now button (required). */
    nowLabel: string;
    dateValue?: string;
    timeValue?: string;
    /** Callback when date value changes. */
    onDateChange?: (value: string) => void;
    /** Callback when time value changes. */
    onTimeChange?: (value: string) => void;
    required?: boolean;
    disabled?: boolean;
    [key: string]: unknown;
}

export default function DateTimeNowInput(props: DateTimeNowInputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            dateValue: "" as const,
            timeValue: "" as const,
            required: false,
            disabled: false,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "dateLabel",
        "timeLabel",
        "nowLabel",
        "dateValue",
        "timeValue",
        "onDateChange",
        "onTimeChange",
        "required",
        "disabled",
    );
    warnMissingName("DateTimeNowInput", p.label, p["aria-label"], p["aria-labelledby"]);
    function handleNow() {
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        p.onDateChange?.(`${year}-${month}-${day}`);
        p.onTimeChange?.(`${hours}:${minutes}`);
    }

    const liveDateValue = liveValue(() =>
        props.dateValue === undefined ? undefined : p.dateValue,
    );
    const liveTimeValue = liveValue(() =>
        props.timeValue === undefined ? undefined : p.timeValue,
    );
    return (
        <div
            class={`date-time-now-input ${p.class}`}
            role="group"
            aria-label={p.label || undefined}
            {...restProps}
        >
            <input
                type="date"
                aria-label={p.dateLabel}
                /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
                {...(props.dateValue === undefined ? {} : { defaultValue: p.dateValue })}
                ref={liveDateValue}
                onInput={(e) => p.onDateChange?.(e.currentTarget.value)}
                required={p.required}
                disabled={p.disabled}
            />
            <input
                type="time"
                aria-label={p.timeLabel}
                /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
                {...(props.timeValue === undefined ? {} : { defaultValue: p.timeValue })}
                ref={liveTimeValue}
                onInput={(e) => p.onTimeChange?.(e.currentTarget.value)}
                required={p.required}
                disabled={p.disabled}
            />
            <button
                type="button"
                aria-label={p.nowLabel}
                onClick={handleNow}
                disabled={p.disabled}
            >
                {p.nowLabel}
            </button>
        </div>
    );
}
