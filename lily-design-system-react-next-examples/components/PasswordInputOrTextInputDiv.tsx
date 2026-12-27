// The reveal button is optional. Removing it, disabling the field or resetting
// its form restores password mode. Never spellcheck the revealed text.

import { compositeAria } from "./composite-aria";
import React, { useRef } from "react";
import { useFormReset } from "./form-reset";
import { useFollowedProp } from "./followed-prop";
import { warnMissingName } from "./dev-warning";

export interface PasswordInputOrTextInputDivProps {
    className?: string;
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    value?: string;
    showToggle?: boolean;
    toggleLabel: string;
    required?: boolean;
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function PasswordInputOrTextInputDiv({
    className = "",
    label,
    inputId,
    labelledBy,
    name,
    form,
    value,
    showToggle = true,
    toggleLabel,
    required = false,
    disabled = false,
    onChange,
    ...restProps
}: PasswordInputOrTextInputDivProps) {
    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    warnMissingName(
        "PasswordInputOrTextInputDiv",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const inputRef = useRef<HTMLInputElement>(null);
    const [visible, setVisible] = useFollowedProp(
        showToggle && !disabled ? undefined : false,
        false,
    );
    useFormReset(inputRef, () => setVisible(false));

    return (
        <div
            className={`password-input-or-text-input-div ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            <input
                name={name}
                form={form}
                ref={inputRef}
                type={visible ? "text" : "password"}
                id={inputId}
                {...aria.control}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                required={required}
                disabled={disabled}
                autoComplete="current-password"
                spellCheck={false}
            />
            {showToggle && (
                <button
                    type="button"
                    aria-label={toggleLabel}
                    aria-pressed={visible}
                    disabled={disabled}
                    onClick={() => setVisible((shown) => !shown)}
                >
                    {toggleLabel}
                </button>
            )}
        </div>
    );
}
