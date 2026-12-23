// SwitchButton component
//
// A headless toggle switch that provides a binary on/off control using
// role="switch" with aria-checked. It renders as a <button> element and
// supports both click and keyboard (Space key) activation. Commonly used
// for settings, preferences, and feature toggles where users need to
// enable or disable a single option without submitting a form.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label.
//   checked — boolean, default false. Whether the switch is on; controlled via checked + onChange.
//   disabled — boolean, default false. Whether the switch is disabled.
//   name — string, optional. When set, a hidden input inside the button sends name=value while the switch is on, and
//     nothing while it is off or disabled, as a checkbox; a form reset puts it back to its first state (P96-T45).
//   value — string, default "on". What the form sends while the switch is on.
//   form — string, optional. The id of the form the switch belongs to, when it sits outside it.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <SwitchButton label="Enable notifications" checked={checked} onChange={setChecked} />
//
// Examples:
//
//   <SwitchButton label="Dark mode" checked={darkMode} onChange={setDarkMode} disabled={locked} />
//
// Keyboard:
//   - Space: toggles the switch between on and off states (native button behavior)
//   - Enter: activates the button (native button behavior)
//
// Accessibility:
//   - role="switch" identifies the element as a two-state toggle switch
//   - aria-checked={checked} communicates whether the switch is on or off
//   - aria-label={label} provides the accessible name for the switch control
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way data binding on checked prop
//   - type="button" prevents accidental form submission
//
// References:
//   - WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/
//   - WAI-ARIA Switch Role: https://www.w3.org/TR/wai-aria-1.2/#switch

import React, { useRef } from "react";
import { useFormReset } from "./form-reset";
import { useFollowedProp } from "./followed-prop";
import { warnMissingName } from "./dev-warning";

export interface SwitchButtonProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Whether the switch is on. Bindable. */
    checked?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    onClick?: React.MouseEventHandler<HTMLButtonElement>;
    onKeyDown?: React.KeyboardEventHandler<HTMLButtonElement>;
    /** Callback when checked changes. */
    onChange?: (value: boolean) => void;
    /** Form field name: with it, the form sends name=value while the switch is on (tasks.md P96-T45). */
    name?: string;
    /** What the form sends while the switch is on. Default "on", as a checkbox. */
    value?: string;
    /** The id of the form the switch belongs to, when it sits outside it. */
    form?: string;
    [key: string]: unknown;
}

export default function SwitchButton({
    className = "",
    label,
    checked: checkedProp = false,
    disabled = false,
    onChange,
    onClick,
    onKeyDown,
    name,
    value = "on",
    form,
    ...restProps
}: SwitchButtonProps) {
    warnMissingName("SwitchButton", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [checked, setChecked] = useFollowedProp(checkedProp, checkedProp);

    // Form reset: back to the first state, one tick after `reset`, unless the reset was cancelled.
    const field = useRef<HTMLInputElement>(null);
    const initial = useRef(checkedProp);
    const takeReset = useFormReset(field, () => {
        setChecked(initial.current);
        onChange?.(initial.current);
    });

    const unavailable =
        disabled || restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true";
    function toggle(event: React.MouseEvent<HTMLButtonElement>) {
        if (unavailable || event.currentTarget.matches(":disabled")) {
            event.preventDefault();
            event.stopPropagation();
            return;
        }
        onClick?.(event);
        if (event.defaultPrevented) return;
        const next = !(takeReset() ? initial.current : checked);
        setChecked(next);
        onChange?.(next);
    }
    function handleKeydown(event: React.KeyboardEvent<HTMLButtonElement>) {
        onKeyDown?.(event);
        if (event.defaultPrevented || (event.key !== " " && event.key !== "Enter")) return;
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
        if (event.repeat || unavailable) event.preventDefault();
        // The native button dispatches the same cancellable click for Space and Enter.
    }

    return (
        <button
            className={`switch-button ${className}`}
            aria-label={label}
            disabled={disabled}
            onClick={toggle}
            onKeyDown={handleKeydown}
            {...restProps}
            type="button"
            role="switch"
            aria-checked={checked}
        >
            {name ? (
                <input
                    ref={field}
                    type="hidden"
                    name={name}
                    value={value}
                    form={form}
                    disabled={!checked || unavailable}
                />
            ) : null}
        </button>
    );
}
