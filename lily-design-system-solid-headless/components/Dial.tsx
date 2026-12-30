// Dial component
//
// A circular dial or knob control for adjusting a numeric value within a
// defined range. Renders as a div with role="slider" and full keyboard
// navigation. Common use cases include volume controls, thermostats, and
// audio equipment settings in control panels and configuration interfaces.
//
// Props:
//   class — string, optional. CSS class name.
//   value — number, default 0. Current dial value; bindable.
//   min — number, default 0. Minimum allowed value.
//   max — number, default 100. Maximum allowed value.
//   step — number, default 1. Increment per key press.
//   label — string, required. Accessible name for the dial.
//   disabled — boolean, default false. Whether the dial is disabled.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Dial label="Volume" value={value} onChange={setValue} min={0} max={100} />
//
// Examples:
//
//   <Dial label="Brightness" value={brightness} onChange={setBrightness} min={0} max={100} step={5} />
//
//
//   <Dial label="Disabled control" value={30} disabled />
//
// Keyboard:
//   - ArrowRight/ArrowUp: increase value by one step
//   - ArrowLeft/ArrowDown: decrease value by one step
//   - Shift+Arrow: increase/decrease value by 10 steps
//   - Right-to-left: ArrowLeft and ArrowRight swap; ArrowUp and ArrowDown do not
//   - Home: set value to minimum
//   - End: set value to maximum
//
// Accessibility:
//   - role="slider" indicates a range input control
//   - aria-label provides the accessible name
//   - aria-valuenow, aria-valuemin, aria-valuemax communicate current range state
//   - aria-disabled="true" present only when disabled
//   - tabindex="0" when enabled, tabindex="-1" when disabled
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - The displayed value stays within the current bounds
//   - No native dial element exists; uses div with role="slider"
//
// References:
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
//   - WAI-ARIA slider role: https://www.w3.org/TR/wai-aria-1.2/#slider

import { rangeLimits } from "./range-value";
import { dialKey, dialPercent, dialValue } from "./dial-keys";
import { omit, createMemo, createEffect, createSignal, untrack } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { warnMissingName } from "./dev-warning";

export interface DialProps {
    class?: string;
    /** Current value. Bindable. */
    value?: number;
    /** Minimum value. */
    min?: number;
    /** Maximum value. */
    max?: number;
    /** Step increment per key press. */
    step?: number;
    /** Accessible label for the dial. */
    label: string;
    /** Whether the dial is disabled. */
    disabled?: boolean;
    tabindex?: number | string;
    /** Callback when value changes. */
    onChange?: (value: number) => void;
    [key: string]: unknown;
}

export default function Dial(props: DialProps) {
    const p = withDefaults(
        { class: "" as const, value: 0, min: 0, max: 100, step: 1, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "value",
        "min",
        "max",
        "step",
        "label",
        "disabled",
        "aria-disabled",
        "tabindex",
        "onChange",
    );
    warnMissingName("Dial", p.label, p["aria-label"], p["aria-labelledby"]);
    const supplied = createMemo(() => p.value);
    const [current, setValue] = createSignal(untrack(supplied));
    createEffect(supplied, (next) => {
        setValue(next);
    });
    const limits = createMemo(() => rangeLimits(p.min, p.max));
    const value = createMemo(() => dialValue(current(), limits().min, limits().max));
    const unavailable = () =>
        p.disabled || p["aria-disabled"] === true || p["aria-disabled"] === "true";

    // The position for a stylesheet to draw, merged with any style the caller passes.
    const style = () => {
        const percent = String(dialPercent(value(), limits().min, limits().max));
        return typeof p.style === "string"
            ? `--dial-value: ${percent}; ${p.style}`
            : { "--dial-value": percent, ...(p.style as Record<string, string> | undefined) };
    };

    function handleKeyDown(event: KeyboardEvent) {
        if (unavailable()) return;
        const next = dialKey(
            event,
            event.currentTarget as Element,
            value(),
            limits().min,
            limits().max,
            p.step,
        );
        if (next === undefined) return;
        setValue(next);
        p.onChange?.(next);
    }

    return (
        <div
            class={`dial ${p.class}`}
            role="slider"
            tabindex={unavailable() ? -1 : Number(p.tabindex ?? 0)}
            aria-label={p.label}
            aria-valuenow={attr(value())}
            aria-valuemin={attr(limits().min)}
            aria-valuemax={attr(limits().max)}
            aria-disabled={attr(unavailable() || undefined)}
            onKeyDown={handleKeyDown}
            {...restProps}
            style={style()}
        ></div>
    );
}
