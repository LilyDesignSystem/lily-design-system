// Slider component
//
// A headless range slider using the native HTML <input type="range"> element.
// Allows users to select a numeric value by dragging a handle along a track.
// Commonly used for adjusting settings like volume, brightness, price ranges,
// or timelines. Provides two-way binding and configurable min/max/step values.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — number, default 50. Current slider value; bindable with value + onChange.
//   min — number, default 0. Minimum allowed value.
//   max — number, default 100. Maximum allowed value.
//   step — number, default 1. Increment between allowed values.
//   disabled — boolean, default false. Whether the slider is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <Slider label="Volume" value={value} onChange={setValue} min={0} max={100} step={5} />
//
// Examples:
//
//   <Slider label="Brightness" value={brightness} onChange={setBrightness} min={0} max={100} />
//
//
//   <Slider label="Max price" value={maxPrice} onChange={setMaxPrice} min={0} max={1000} step={10} />
//
// Keyboard:
//   - Left Arrow/Down Arrow: decrease value by one step (native behavior)
//   - Right Arrow/Up Arrow: increase value by one step (native behavior)
//   - Home: set to minimum value (native behavior)
//   - End: set to maximum value (native behavior)
//   - Page Up/Down: increase/decrease by a larger step (browser-dependent)
//
// Accessibility:
//   - aria-label provides the accessible name for the slider
//   - Native <input type="range"> has implicit slider role
//   - min, max, step attributes communicate range to assistive technology
//
// Internationalization:
//   - The label prop externalizes the accessible name for localization
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value uses controlled for two-way binding with value + onChange
//   - Relies entirely on native <input type="range"> behavior
//
// References:
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
//   - MDN input type="range": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range

import { rangeLimits, rangeValue } from "./range-value";
import { omit, untrack } from "solid-js";
import { withDefaults } from "./defaults";
import { nameWarning } from "./name-warning";

export interface SliderProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Current value. Bindable. */
    value?: number;
    /** Minimum value. */
    min?: number;
    /** Maximum value. */
    max?: number;
    /** Step increment. */
    step?: number;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: number) => void;
    [key: string]: unknown;
}

export default function Slider(props: SliderProps) {
    const p = withDefaults(
        { class: "" as const, value: 50, min: 0, max: 100, step: 1, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "min",
        "max",
        "step",
        "disabled",
        "onChange",
    );
    const limits = () => rangeLimits(p.min, p.max);
    const position = () => rangeValue(p.value, limits().min, limits().max);
    const initial = untrack(position);
    return (
        <input
            ref={nameWarning("Slider", p)}
            class={`slider ${p.class}`}
            type="range"
            aria-label={p.label || undefined}
            min={limits().min}
            max={limits().max}
            step={p.step}
            defaultValue={initial}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: position() })}
            onInput={(e) => {
                if (!e.currentTarget.matches(":disabled"))
                    p.onChange?.(e.currentTarget.valueAsNumber);
            }}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
