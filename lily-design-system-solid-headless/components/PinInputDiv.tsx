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
//   class — string, optional. CSS class name.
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
//   - Changing length preserves digits in the remaining boxes
//
// References:
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

import { omit, createEffect, createSignal, untrack, createMemo } from "solid-js";
import { followed } from "./followed";
import { pinEntry, pinKey, pinSlots } from "./pin-keys";
import { useFormReset } from "./form-reset";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";

export interface PinInputDivProps {
    class?: string;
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
    /** Form field name. A form then submits the whole code, from a hidden field. */
    name?: string;
    /** The id of the form the code belongs to, when the component is outside it. */
    form?: string;
    /** Whether all inputs are disabled */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function PinInputDiv(props: PinInputDivProps) {
    const p = withDefaults(
        { class: "" as const, length: 4, value: "" as const, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "length",
        "digitLabel",
        "value",
        "name",
        "form",
        "disabled",
        "onChange",
    );
    warnMissingName("PinInputDiv", p.label, p["aria-label"], p["aria-labelledby"]);
    // Seeded from the initial `value`, which used to be ignored.
    const initial = p.value;
    // A value set by the page fills the boxes. Digits with a gap join to the same value, so what is typed stays put.
    let seen = initial;
    const [digits, setDigits] = createSignal<string[]>((previous) => {
        const value = p.value;
        const replaced = value !== seen;
        seen = value;
        if (previous === undefined) return pinSlots(initial, p.length);
        return pinSlots(replaced && value !== previous.join("") ? value : previous, p.length);
    });
    // A memo: the boxes are rebuilt, losing focus, only when the length changes.
    const length = createMemo(() => p.length);
    const slots = createMemo(() => Array.from({ length: length() }, (_, index) => index));
    const inputRefs: { current: (HTMLInputElement | null)[] } = { current: [] };

    const rootRef: { current: HTMLDivElement | null } = { current: null };
    const hiddenRef: { current: HTMLInputElement | null } = { current: null };
    // The hidden field knows its owner, which `form` may put elsewhere in the document.
    const takeReset = useFormReset(
        () => (p.name ? hiddenRef.current : rootRef.current),
        () => setDigits(pinSlots(initial, p.length)),
    );

    // Sync combined p.value to parent
    createEffect(
        followed(() => [digits()]),
        () =>
            untrack(() => {
                const combined = digits().join("");
                if (combined !== p.value) {
                    p.onChange?.(combined);
                }
            }),
    );

    function enter(index: number, text: string, backspace = false) {
        const base = takeReset() ? pinSlots(initial, p.length) : digits();
        const target = backspace && !base[index] && index > 0 ? index - 1 : index;
        setDigits(pinEntry(base, target, text));
        if (text || target !== index)
            inputRefs.current[Math.min(target + text.length, p.length - 1)]?.focus();
    }

    function handleInput(index: number, event: Event & { currentTarget: HTMLInputElement }): void {
        const field = event.currentTarget;
        const text = field.value;
        if (p.disabled || field.matches(":disabled") || !/^[0-9]*$/.test(text)) {
            field.value = digits()[index];
            return;
        }
        if (text.length > 1) field.value = text[0];
        enter(index, text);
    }

    function handleKeyDown(
        index: number,
        event: KeyboardEvent & { currentTarget: HTMLInputElement },
    ): void {
        if (p.disabled) return;
        const action = pinKey(event, event.currentTarget, index, p.length);
        if (action === "Backspace") enter(index, "", true);
        else if (action !== undefined) inputRefs.current[action]?.focus();
    }

    return (
        <div
            ref={(el) => (rootRef.current = el)}
            class={`pin-input-div ${p.class}`}
            role="group"
            aria-label={p.label || undefined}
            {...restProps}
        >
            {slots().map((index) => (
                <input
                    ref={(el) => {
                        inputRefs.current[index] = el;
                    }}
                    type="text"
                    inputmode="numeric"
                    maxlength={1}
                    aria-labelledby={
                        p.digitLabel || p.label
                            ? undefined
                            : (p["aria-labelledby"] as string | undefined)
                    }
                    aria-label={
                        p.digitLabel ? p.digitLabel(index + 1, p.length) : p.label || undefined
                    }
                    value={digits()[index]}
                    defaultValue={digits()[index]}
                    disabled={p.disabled}
                    onInput={(e) => handleInput(index, e)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                />
            ))}
            {p.name ? (
                <input
                    ref={(el) => (hiddenRef.current = el)}
                    type="hidden"
                    name={p.name}
                    form={p.form}
                    // spread: a plain `value={…}` compiles to an undefined branch that no string can take
                    {...{ value: digits().join("") }}
                    disabled={p.disabled}
                />
            ) : null}
        </div>
    );
}
