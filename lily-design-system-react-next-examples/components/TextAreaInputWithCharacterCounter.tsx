// Match the native textarea maxlength units. Show the count immediately and
// update the status only after typing pauses.

import { useAnnouncedText } from "./use-announced-text";
import React, { useId, useState } from "react";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface TextAreaInputWithCharacterCounterProps {
    className?: string;
    /** Accessible name for the text-area-input */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Current text-area-input value */
    value?: string;
    /** Maximum number of characters allowed */
    maxLength: number;
    /** Counter text template with {count} and {max} placeholders */
    counterTemplate?: string;
    /** Milliseconds of quiet before the counter's status takes the new count */
    announceDelay?: number;
    /** Number of visible text rows */
    rows?: number;
    /** Placeholder text for the text-area-input */
    placeholder?: string;
    /** Callback when value changes */
    onChange?: (value: string) => void;
    /** Whether the text-area-input is required */
    required?: boolean;
    /** Whether the text-area-input is disabled */
    disabled?: boolean;
    [key: string]: unknown;
}

export default function TextAreaInputWithCharacterCounter({
    className = "",
    label,
    inputId,
    labelledBy,
    name,
    form,
    value: valueProp,
    maxLength,
    counterTemplate = "{count} / {max}",
    announceDelay = 1000,
    rows = undefined,
    placeholder = undefined,
    onChange,
    required = false,
    disabled = false,
    ...restProps
}: TextAreaInputWithCharacterCounterProps) {
    warnMissingName(
        "TextAreaInputWithCharacterCounter",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const field = React.useRef<HTMLTextAreaElement>(null);
    const [text, setText] = useState("");
    const value = valueProp ?? text;
    useFormReset(field, () => setText(""));
    const counterId = useId();
    const aria = compositeAria(restProps, { label, inputId, labelledBy, describedBy: counterId });
    const counterText = counterTemplate
        .replace(/\{count\}/g, String(value.length))
        .replace(/\{max\}/g, String(maxLength));

    const announced = useAnnouncedText(counterText, announceDelay);

    return (
        <div
            className={`text-area-input-with-character-counter ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            <textarea
                name={name}
                form={form}
                ref={field}
                id={inputId}
                {...aria.control}
                value={value}
                onChange={(event) => {
                    const next = event.currentTarget.value;
                    if (valueProp === undefined) setText(next);
                    onChange?.(next);
                }}
                maxLength={maxLength}
                rows={rows}
                placeholder={placeholder}
                required={required}
                disabled={disabled}
            />
            <span id={counterId}>
                <span aria-hidden="true">{counterText}</span>
                <span
                    className="screen-reader-span"
                    role="status"
                >
                    {announced}
                </span>
            </span>
        </div>
    );
}
