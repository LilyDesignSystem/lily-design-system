// DateTimeNowInput component
//
// A headless component that wraps a native <input type="date">, <input type="time">,
// and <button type="button"> inside a <div>. The "Now" button sets both inputs to the
// current local date and time when clicked. Useful for event logging, timestamping,
// incident reporting, and any scenario where users need to quickly capture the current
// date and time or manually enter a specific date and time.
//
// Props:
//   className — string, optional. CSS class name.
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

import { resolveLabel } from "./resolve-label";
import React from "react";
import { warnMissingName } from "./dev-warning";

export interface DateTimeNowInputProps {
    className?: string;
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

export default function DateTimeNowInput({
    className = "",
    label,
    dateLabel,
    timeLabel,
    nowLabel,
    dateValue,
    timeValue,
    onDateChange,
    onTimeChange,
    required = false,
    disabled = false,
    ...restProps
}: DateTimeNowInputProps) {
    warnMissingName(
        "DateTimeNowInput",
        label,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const date = React.useRef<HTMLInputElement>(null);
    const time = React.useRef<HTMLInputElement>(null);
    function handleNow(event: React.MouseEvent<HTMLButtonElement>) {
        if (event.defaultPrevented || event.currentTarget.matches(":disabled")) return;
        const now = new Date();
        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, "0");
        const day = String(now.getDate()).padStart(2, "0");
        const hours = String(now.getHours()).padStart(2, "0");
        const minutes = String(now.getMinutes()).padStart(2, "0");
        const localDate = `${year}-${month}-${day}`;
        const localTime = `${hours}:${minutes}`;
        // Leave controlled fields to the parent. Updating only the native value
        // of an uncontrolled input preserves its form reset value.
        if (dateValue === undefined && date.current) date.current.value = localDate;
        if (timeValue === undefined && time.current) time.current.value = localTime;
        onDateChange?.(localDate);
        onTimeChange?.(localTime);
    }

    return (
        <div
            className={`date-time-now-input ${className}`}
            role="group"
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
        >
            <input
                ref={date}
                type="date"
                aria-label={dateLabel}
                value={dateValue}
                onChange={(e) => onDateChange?.(e.target.value)}
                required={required}
                disabled={disabled}
            />
            <input
                ref={time}
                type="time"
                aria-label={timeLabel}
                value={timeValue}
                onChange={(e) => onTimeChange?.(e.target.value)}
                required={required}
                disabled={disabled}
            />
            <button
                type="button"
                aria-label={nowLabel}
                onClick={handleNow}
                disabled={disabled}
            >
                {nowLabel}
            </button>
        </div>
    );
}
