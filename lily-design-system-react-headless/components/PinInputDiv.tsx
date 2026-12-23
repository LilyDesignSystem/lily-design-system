// PinInputDiv component
//
// A headless PIN input that renders a group of single-character numeric inputs
// for entering PINs, verification codes, or one-time passwords (OTPs). Each
// digit occupies its own input field, creating a segmented entry experience that
// communicates the expected code length. Focus auto-advances on digit entry and
// retreats on Backspace. Commonly used in two-factor authentication, SMS
// verification, and secure PIN entry interfaces.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible label for the group of inputs via aria-label.
//   length — number, default 4. Number of digit inputs to render.
//   value — string, default "". Combined string of all entered digits.
//   disabled — boolean, default false. Whether all inputs are disabled.
//   onChange — callback, optional. Called with the combined digit string when value changes.
//   ...restProps — additional HTML attributes spread onto the group <div>.
//
// Syntax:
//   <PinInputDiv label="Enter PIN" value={pin} onChange={setPin} />
//
// Examples:
//   <PinInputDiv label="Enter PIN" value={pin} onChange={setPin} />
//   <PinInputDiv label="Verification Code" length={6} value={code} onChange={setCode} />
//   <PinInputDiv label="Locked PIN" disabled />
//
// Keyboard:
//   - Digit entry: enters value and auto-focuses next input
//   - Backspace: clears current digit or moves to previous input if empty
//   - ArrowLeft: focuses previous input
//   - ArrowRight: focuses next input
//   - Tab: standard tab navigation in/out of the group
//
// Accessibility:
//   - role="group" with aria-label on the container identifies the PIN group
//   - Each input is named by `digitLabel(position, length)` when given (e.g. "Digit 2 of 4"), else by `label`
//   - inputmode="numeric" ensures numeric keyboard on mobile devices
//   - maxlength="1" restricts each input to a single character
//
// Internationalization:
//   - The label prop is consumer-provided for the group name
//   - Each digit's name comes from the consumer's `digitLabel`; without it the group `label` is used. No English default
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Only accepts numeric characters (0-9); non-numeric input is rejected
//   - Pasting a numeric string fills successive boxes from the focused position.
//
// References:
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

import React, { useState, useRef } from "react";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

export interface PinInputDivProps {
    className?: string;
    /** Accessible label for the group of inputs */
    label?: string;
    /** Number of digit inputs to render */
    length?: number;
    /**
     * Each digit input's accessible name, e.g. (n, of) => `Digit ${n} of ${of}`.
     * Without it each input is named by `label`: no English default.
     */
    digitLabel?: (position: number, length: number) => string;
    /** Combined string of all entered digits */
    value?: string;
    /** Whether all inputs are disabled */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

function slots(source: string | string[], length: number): string[] {
    return Array.from({ length }, (_, index) => {
        const digit = source[index] ?? "";
        return /^[0-9]$/.test(digit) ? digit : "";
    });
}

export default function PinInputDiv({
    className = "",
    label,
    length = 4,
    digitLabel,
    value,
    disabled = false,
    onChange,
    ...restProps
}: PinInputDivProps) {
    warnMissingName("PinInputDiv", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const count = Number.isFinite(length) ? Math.max(0, Math.trunc(length)) : 4;
    const initial = useRef(value ?? "");
    const root = useRef<HTMLDivElement>(null);
    const inputs = useRef<(HTMLInputElement | null)[]>([]);
    const [edit, setEdit] = useState(() => ({
        source: value,
        digits: slots(initial.current, count),
    }));
    const { digits } = edit;
    // A parent echoing onChange cannot represent empty slots in the middle.
    // Preserve those positions, but apply an external replacement before paint.
    if (edit.source !== value || digits.length !== count) {
        const replace = value !== undefined && value !== edit.source && value !== digits.join("");
        setEdit({ source: value, digits: slots(replace ? value : digits, count) });
    }

    function update(next: string[]): void {
        setEdit({ source: value, digits: next });
        const combined = next.join("");
        if (combined !== digits.join("")) onChange?.(combined);
    }

    useFormReset(root, () => update(slots(initial.current, count)));

    function focus(index: number): void {
        const input = inputs.current[index];
        input?.focus();
        input?.select();
    }

    function enter(index: number, text: string): void {
        if (disabled || !/^[0-9]*$/.test(text)) return;
        const next = digits.slice();
        const inserted = text.slice(0, count - index);
        if (inserted) {
            for (let i = 0; i < inserted.length; i++) next[index + i] = inserted[i];
        } else {
            next[index] = "";
        }
        update(next);
        if (inserted) focus(Math.min(index + inserted.length, count - 1));
    }

    function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLInputElement>): void {
        if (
            disabled ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229 ||
            event.currentTarget.matches(":disabled") ||
            event.altKey ||
            event.ctrlKey ||
            event.metaKey
        )
            return;
        if (event.key === "Backspace") {
            event.preventDefault();
            const target = !digits[index] && index > 0 ? index - 1 : index;
            enter(target, "");
            if (target !== index) focus(target);
            return;
        }
        if (event.shiftKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
        const input = event.currentTarget;
        const rtl = input.ownerDocument.defaultView?.getComputedStyle(input).direction === "rtl";
        const next = index + ((event.key === "ArrowLeft") === rtl ? 1 : -1);
        if (next >= 0 && next < count) {
            event.preventDefault();
            focus(next);
        }
    }

    const forwarded = restProps["aria-label"];
    const groupLabel =
        typeof forwarded === "string" && forwarded.trim() ? forwarded : label?.trim() || undefined;
    return (
        <div
            className={`pin-input-div ${className}`}
            ref={root}
            role="group"
            {...restProps}
            aria-label={groupLabel}
        >
            {digits.map((digit, index) => {
                const name = digitLabel?.(index + 1, count)?.trim() || groupLabel;
                return (
                    <input
                        key={index}
                        ref={(input) => {
                            inputs.current[index] = input;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        aria-labelledby={
                            name ? undefined : (restProps["aria-labelledby"] as string | undefined)
                        }
                        aria-label={name}
                        value={digit}
                        disabled={disabled}
                        onFocus={(event) => event.currentTarget.select()}
                        onChange={(event) => {
                            if (!event.currentTarget.matches(":disabled"))
                                enter(index, event.currentTarget.value);
                        }}
                        onPaste={(event) => {
                            if (event.defaultPrevented || event.currentTarget.matches(":disabled"))
                                return;
                            const text = event.clipboardData.getData("text/plain").trim();
                            event.preventDefault();
                            if (text) enter(index, text);
                        }}
                        onKeyDown={(event) => handleKeyDown(index, event)}
                    />
                );
            })}
        </div>
    );
}
