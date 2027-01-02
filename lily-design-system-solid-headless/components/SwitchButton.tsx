// SwitchButton component
//
// A headless toggle switch that provides a binary on/off control using
// role="switch" with aria-checked. It renders as a <button> element and
// supports both click and keyboard (Space key) activation. Commonly used
// for settings, preferences, and feature toggles where users need to
// enable or disable a single option without submitting a form.
//
// Props:
//   class — string, optional. CSS class name.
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
//   <SwitchButton label="Text message reminders" name="reminders" value="yes" checked={on()} onChange={setOn} />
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

import { omit, createSignal, untrack, createMemo } from "solid-js";
import { useFormReset } from "./form-reset";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";

export interface SwitchButtonProps {
    class?: string;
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

export default function SwitchButton(props: SwitchButtonProps) {
    const p = withDefaults(
        { class: "" as const, checked: false, disabled: false, value: "on" as const },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "checked",
        "disabled",
        "onChange",
        "name",
        "value",
        "form",
    );
    warnMissingName("SwitchButton", p.label, p["aria-label"], p["aria-labelledby"]);
    const [checked, setChecked] = createSignal(createMemo(() => p.checked));

    // Form reset: back to the first state, one tick after `reset`, unless the reset was cancelled (P96-T45).
    let field: HTMLInputElement | undefined;
    const initial = untrack(() => p.checked);
    const takeReset = useFormReset(
        () => (p.name ? field : undefined),
        () => {
            setChecked(initial);
            p.onChange?.(initial);
        },
        () => p.form,
    );

    function toggle(event: MouseEvent) {
        if (p.disabled || (event.currentTarget as HTMLButtonElement).matches(":disabled")) return;
        (restProps.onClick as ((e: MouseEvent) => void) | undefined)?.(event);
        if (event.defaultPrevented) return;
        const next = !(takeReset() ? initial : checked());
        setChecked(next);
        p.onChange?.(next);
    }

    function handleKeydown(event: KeyboardEvent) {
        (restProps.onKeyDown as ((e: KeyboardEvent) => void) | undefined)?.(event);
        if (event.defaultPrevented || event.isComposing || event.keyCode === 229) return;
        if (event.key !== " " && event.key !== "Enter") return;
        if (event.key === "Enter" && !event.repeat) return;
        event.preventDefault();
        if (!event.repeat) (event.currentTarget as HTMLButtonElement).click();
    }

    return (
        <button
            class={`switch-button ${p.class}`}
            type="button"
            role="switch"
            aria-checked={attr(checked())}
            aria-label={p.label}
            disabled={p.disabled}
            {...restProps}
            onClick={toggle}
            onKeyDown={handleKeydown}
        >
            {p.name ? (
                <input
                    ref={(el) => (field = el)}
                    type="hidden"
                    name={p.name}
                    value={p.value}
                    form={p.form}
                    disabled={!checked() || p.disabled}
                />
            ) : null}
        </button>
    );
}
