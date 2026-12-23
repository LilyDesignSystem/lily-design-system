// MultiSelect component
//
// A headless multiple-selection list wrapping the native <select multiple>.
// Native keyboard and pointer behaviour only; value is a string array.
//
// Props:
//   className -- string, optional. CSS class name.
//   label -- string, required. Accessible name via aria-label.
//   value -- string[], default []. Selected option values; onChange receives the array.
//   size -- number, optional. Visible rows.
//   required, disabled -- standard form props.
//   children -- Option elements.
//   ...restProps -- spread onto the <select>.
//
// Keyboard: native <select multiple> (arrows, Shift/Ctrl+click, Space).
// Accessibility: native listbox role; aria-label={label}.
// Internationalization: label is consumer-supplied.

import { resolveLabel } from "./resolve-label";
import React, { useRef } from "react";
import { sameValues, useFollowedProp } from "./followed-prop";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";

export interface MultiSelectProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Selected values. Bindable. */
    value?: string[];
    /** Visible rows. */
    size?: number;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Option elements to render inside. */
    children?: React.ReactNode;
    /** Callback when the selection changes. */
    onChange?: (value: string[]) => void;
    [key: string]: unknown;
}

export default function MultiSelect({
    className = "",
    label,
    value: valueProp = [],
    size = undefined,
    required = false,
    disabled = false,
    onChange,
    children,
    ...restProps
}: MultiSelectProps) {
    const [value, setValue] = useFollowedProp(valueProp, valueProp, sameValues);
    const selectRef = useRef<HTMLSelectElement>(null);
    const setField = useNameWarning<HTMLSelectElement>("MultiSelect", label, restProps, selectRef);
    const initialValue = useRef(valueProp);

    // Form reset: restore the initial selection and tell the consumer.
    useFormReset(selectRef, () => {
        setValue(initialValue.current);
        onChange?.(initialValue.current);
    });

    return (
        <select
            className={`multi-select ${className}`}
            size={size}
            value={value}
            onChange={(e) => {
                const next = Array.from(e.target.selectedOptions).map((o) => o.value);
                setValue(next);
                onChange?.(next);
            }}
            required={required}
            disabled={disabled}
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
            multiple
            ref={setField}
        >
            {children}
        </select>
    );
}
