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
//   - Space: toggles the switch between on and off states (custom handler with preventDefault)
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

import React, { useEffect, useRef, useState } from "react";
import { warnMissingName } from "./dev-warning";

export interface SwitchButtonProps {
    className?: string;
    /** Accessible label. */
    label: string;
    /** Whether the switch is on. Bindable. */
    checked?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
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
    name,
    value = "on",
    form,
    ...restProps
}: SwitchButtonProps) {
    warnMissingName("SwitchButton", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [checked, setChecked] = useState(checkedProp);

    // Sync internal state when the prop changes externally.
    useEffect(() => {
        setChecked(checkedProp);
    }, [checkedProp]);

    // Form reset: back to the first state, one tick after `reset`, unless the reset was cancelled.
    const field = useRef<HTMLInputElement>(null);
    const initial = useRef(checkedProp);
    const latestOnChange = useRef(onChange);
    latestOnChange.current = onChange;
    useEffect(() => {
        const owner = field.current?.form;
        if (!owner) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onReset = (event: Event) => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (event.defaultPrevented) return;
                setChecked(initial.current);
                latestOnChange.current?.(initial.current);
            }, 0);
        };
        owner.addEventListener("reset", onReset);
        return () => {
            clearTimeout(timer);
            owner.removeEventListener("reset", onReset);
        };
    }, [name, form]);

    function toggle() {
        if (!disabled) {
            const next = !checked;
            setChecked(next);
            onChange?.(next);
        }
    }

    function handleKeydown(event: React.KeyboardEvent) {
        if (event.key === " " && !disabled) {
            event.preventDefault();
            toggle();
        }
    }

    return (
        <button
            className={`switch-button ${className}`}
            type="button"
            role="switch"
            aria-checked={checked}
            aria-label={label}
            disabled={disabled}
            onClick={toggle}
            onKeyDown={handleKeydown}
            {...restProps}
        >
            {name ? (
                <input
                    ref={field}
                    type="hidden"
                    name={name}
                    value={value}
                    form={form}
                    disabled={!checked || disabled}
                />
            ) : null}
        </button>
    );
}
