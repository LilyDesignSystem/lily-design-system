// MultiSelectWithExtras component
//
// A wrapper <div> with optional before/after content around a native
// <select multiple>. The accessible name sits on the select, not the wrapper.
//
// Props:
//   className -- string, optional. CSS class name (wrapper).
//   label -- string, required. aria-label on the <select>.
//   value -- string[], default []. Selected values; onChange receives the array.
//   size -- number, optional. Visible rows.
//   required, disabled -- standard form props (on the select).
//   before, after -- ReactNode, optional. Content around the select.
//   children -- Option elements.
//   ...restProps -- spread onto the wrapper <div>.
//
// Keyboard: native <select multiple>.

import { compositeAria } from "./composite-aria";
import React, { useRef } from "react";
import { sameValues, useFollowedProp } from "./followed-prop";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface MultiSelectWithExtrasProps {
    className?: string;
    /** Accessible label (on the select). */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** Submission name for each selected value. */
    name?: string;
    /** Id of an external form that owns the select. */
    form?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Selected values. Bindable. */
    value?: string[];
    /** Visible rows. */
    size?: number;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Option elements. */
    children?: React.ReactNode;
    /** Content before the select. */
    before?: React.ReactNode;
    /** Content after the select. */
    after?: React.ReactNode;
    /** Callback when the selection changes. */
    onChange?: (value: string[]) => void;
    [key: string]: unknown;
}

export default function MultiSelectWithExtras({
    className = "",
    label,
    inputId,
    name,
    form,
    labelledBy,
    value: valueProp = [],
    size = undefined,
    required = false,
    disabled = false,
    before,
    after,
    onChange,
    children,
    ...restProps
}: MultiSelectWithExtrasProps) {
    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    warnMissingName(
        "MultiSelectWithExtras",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const [value, setValue] = useFollowedProp(valueProp, valueProp, sameValues);
    const selectRef = useRef<HTMLSelectElement>(null);
    const initialValue = useRef(valueProp);

    // Form reset: restore the initial selection and tell the consumer.
    useFormReset(selectRef, () => {
        setValue(initialValue.current);
        onChange?.(initialValue.current);
    });

    return (
        <div
            className={`multi-select-with-extras ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            {before && before}
            <select
                ref={selectRef}
                multiple
                id={inputId}
                name={name}
                form={form}
                {...aria.control}
                size={size}
                value={value}
                onChange={(e) => {
                    const next = Array.from(e.target.selectedOptions).map((o) => o.value);
                    setValue(next);
                    onChange?.(next);
                }}
                required={required}
                disabled={disabled}
            >
                {children}
            </select>
            {after && after}
        </div>
    );
}
