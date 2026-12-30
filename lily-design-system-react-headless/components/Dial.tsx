// Dial component
//
// A circular dial or knob control for adjusting a numeric value within a
// defined range. Renders as a div with role="slider" and full keyboard
// navigation. Common use cases include volume controls, thermostats, and
// audio equipment settings in control panels and configuration interfaces.
//
// Props:
//   className — string, optional. CSS class name.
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
import { resolveLabel } from "./resolve-label";
import React from "react";
import { useFollowedProp } from "./followed-prop";
import { dialKey, dialPercent, dialValue } from "./dial-keys";
import { warnMissingName } from "./dev-warning";

export interface DialProps {
    className?: string;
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
    tabIndex?: number;
    "aria-disabled"?: React.AriaAttributes["aria-disabled"];
    onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
    /** Callback when value changes. */
    onChange?: (value: number) => void;
    [key: string]: unknown;
}

export default function Dial({
    className = "",
    value: valueProp = 0,
    min: minimum = 0,
    max: maximum = 100,
    step = 1,
    label,
    disabled = false,
    onChange,
    onKeyDown,
    ...restProps
}: DialProps) {
    const { min, max } = rangeLimits(minimum, maximum);
    warnMissingName("Dial", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const [current, setValue] = useFollowedProp(valueProp, valueProp);
    const value = dialValue(current, min, max);

    const unavailable =
        disabled || restProps["aria-disabled"] === true || restProps["aria-disabled"] === "true";
    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        onKeyDown?.(event);
        if (unavailable || event.defaultPrevented) return;
        const next = dialKey(event.nativeEvent, event.currentTarget, value, min, max, step);
        if (next === undefined) return;
        setValue(next);
        onChange?.(next);
    }

    return (
        <div
            className={`dial ${className}`}
            role="slider"
            aria-valuenow={value}
            aria-valuemin={min}
            aria-valuemax={max}
            {...restProps}
            style={
                {
                    "--dial-value": dialPercent(value, min, max),
                    ...(restProps.style as React.CSSProperties | undefined),
                } as React.CSSProperties
            }
            aria-label={resolveLabel(label, restProps["aria-label"])}
            tabIndex={unavailable ? -1 : (restProps.tabIndex ?? 0)}
            aria-disabled={disabled || restProps["aria-disabled"]}
            onKeyDown={handleKeyDown}
        ></div>
    );
}
