// DateField component
//
// A date asked for as three parts, day, month and year, in a <fieldset> named by its
// <legend>, with optional helper text and an error message, all linked by generated
// ids. It suits dates people know by heart, such as a date of birth. The order of the
// parts and every label are the consumer's: there is no regional or English default.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. The legend, naming the whole date.
//   dayLabel, monthLabel, yearLabel — string. The parts' labels; each is required when its part is shown.
//   order — "ymd" | "dmy" | "mdy", default "ymd" (ISO 8601). The order of the parts.
//   precision — "day" | "month" | "year", default "day". A month asks for month and year, a year for the year alone;
//     the value is YYYY-MM or YYYY, never padded with an invented day or month (openEHR DV_DATE, FHIR partial dates).
//   value — string, default "". YYYY-MM-DD once all three parts are filled, else "".
//     A new value fills the parts; onChange reports each change.
//   onChange — (value: string) => void, optional.
//   name — string, optional. Base name: the parts are {name}-day, -month, -year.
//   autocomplete — "bday", optional. A date of birth: the parts autocomplete as bday-day, -month, -year.
//   description — string, optional. Helper text, linked from the fieldset.
//   error — string, optional. Error message, linked from the fieldset and announced.
//   required — boolean, default false. Every part is required.
//   disabled — boolean, default false. The fieldset and its parts are disabled.
//   id — string, optional. Base id: the parts are {id}-day, -month, -year.
//   ...restProps — additional HTML attributes spread onto the <fieldset>.
//
// Syntax:
//   <DateField label="Date of birth" dayLabel="Day" monthLabel="Month" yearLabel="Year" value={value} onChange={setValue} />
//
// Keyboard:
//   - Tab moves between the parts; each is a native text field
//
// Accessibility:
//   - <fieldset> + <legend> name the group, announced with each part
//   - <label htmlFor> names each part
//   - aria-describedby on the fieldset links the description and the error
//   - aria-invalid="true" on each part while an error is shown
//   - role="alert" on the error paragraph announces it
//
// Internationalization:
//   - Every label is a prop, and the order is a prop: no English, no regional default
//
// References:
//   - WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/

import React, { useId, useRef, useState } from "react";
import { descriptionIds } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

import {
    dateParts,
    dateSequence,
    join,
    split,
    type Part,
    type Parts,
    type Precision,
} from "./date-parts";

export interface DateFieldProps {
    className?: string;
    label: string;
    /** Required when precision is "day". */
    dayLabel?: string;
    /** Required unless precision is "year". */
    monthLabel?: string;
    yearLabel: string;
    order?: "ymd" | "dmy" | "mdy";
    /** How much of the date is asked for. Default "day". */
    precision?: Precision;
    value?: string;
    onChange?: (value: string) => void;
    name?: string;
    form?: string;
    autocomplete?: "bday";
    description?: string;
    error?: string;
    required?: boolean;
    disabled?: boolean;
    id?: string;
    [key: string]: unknown;
}

export default function DateField({
    className = "",
    label,
    dayLabel,
    monthLabel,
    yearLabel,
    order = "ymd",
    precision = "day",
    value = "",
    onChange,
    name = undefined,
    form,
    autocomplete = undefined,
    description = undefined,
    error = undefined,
    required = false,
    disabled = false,
    id = undefined,
    ...restProps
}: DateFieldProps) {
    warnMissingName("DateField", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const shown = dateParts(precision);
    if (shown.includes("day"))
        warnMissingProp("DateField", "dayLabel", dayLabel, "the day part needs a label.");
    if (shown.includes("month"))
        warnMissingProp("DateField", "monthLabel", monthLabel, "the month part needs a label.");
    const generatedId = `date-field-${useId()}`;
    const baseId = id ?? generatedId;
    const descriptionId = `${baseId}-desc`;
    const errorId = `${baseId}-error`;
    const describedBy =
        [description ? descriptionId : "", error ? errorId : ""].filter(Boolean).join(" ") ||
        undefined;
    const [parts, setParts] = useState<Parts>(() => split(value, shown));

    // A value set from outside fills the parts, in the same render; one the parts produced leaves them as typed.
    const [seen, setSeen] = useState({ value, precision });
    if (seen.value !== value || seen.precision !== precision) {
        setSeen({ value, precision });
        if (seen.precision !== precision || join(parts, shown) !== value)
            setParts(split(value, shown));
    }

    const year = useRef<HTMLInputElement>(null);
    const initial = useRef(value);
    const takeReset = useFormReset(year, () => setParts(split(initial.current, shown)));

    const labels: Parts = { day: dayLabel ?? "", month: monthLabel ?? "", year: yearLabel };

    function update(part: Part, text: string) {
        const base = takeReset() ? split(initial.current, shown) : parts;
        const next = { ...base, [part]: text };
        setParts(next);
        onChange?.(join(next, shown));
    }

    return (
        <fieldset
            form={form}
            className={`date-field ${className}`}
            data-precision={precision === "day" ? undefined : precision}
            disabled={disabled}
            {...restProps}
            aria-describedby={descriptionIds(
                describedBy,
                restProps["aria-describedby"] as string | undefined,
            )}
        >
            <legend>{label}</legend>
            {dateSequence(order, shown).map((part) => (
                <React.Fragment key={part}>
                    <label htmlFor={`${baseId}-${part}`}>{labels[part]}</label>
                    <input
                        ref={part === "year" ? year : undefined}
                        form={form}
                        className={`date-field-${part}`}
                        id={`${baseId}-${part}`}
                        name={name ? `${name}-${part}` : undefined}
                        type="text"
                        inputMode="numeric"
                        autoComplete={autocomplete === "bday" ? `bday-${part}` : undefined}
                        maxLength={part === "year" ? 4 : 2}
                        value={parts[part]}
                        onChange={(event) => update(part, event.target.value)}
                        required={required}
                        aria-invalid={error ? true : undefined}
                    />
                </React.Fragment>
            ))}
            {description && <p id={descriptionId}>{description}</p>}
            {error && (
                <p
                    id={errorId}
                    role="alert"
                >
                    {error}
                </p>
            )}
        </fieldset>
    );
}
