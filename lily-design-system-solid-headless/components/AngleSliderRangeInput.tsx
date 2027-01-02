// AngleSliderRangeInput component
//
// A headless slider for selecting an angle value (0–360 degrees). Built on
// the native <input type="range"> with full ARIA slider semantics. Useful
// for rotation controls, compass direction pickers, hue angle selectors,
// or any circular/angular value input.
//
// Props:
//   class — string, optional. CSS class name.
//   value           — number, default 0, bindable. Current angle in degrees.
//   min             — number, default 0. Minimum angle.
//   max             — number, default 360. Maximum angle.
//   step            — number, default 1. Step increment.
//   label           — string, required. Accessible label for the slider.
//   disabled        — boolean, default false. Whether the slider is disabled.
//   name            — string, optional. Form field name for submission.
//   id              — string, optional. Element ID.
//   valueTextSuffix — string, default "°". Suffix for aria-valuetext
//                     (e.g., "°" makes "90°" for screen readers).
//   ...restProps    — additional HTML attributes spread onto <input>.
//
// Syntax:
//   <AngleSliderRangeInput label="Rotation" value={angle} onChange={setAngle} />
//
// Examples:
//
//   <AngleSliderRangeInput label="Rotation" value={angle} onChange={setAngle} />
//
//
//   <AngleSliderRangeInput label="Direction" value={90} step={15} />
//
//
//   <AngleSliderRangeInput label="Hue" min={0} max={360}
//     valueTextSuffix=" degrees" value={hue} onChange={setHue} />
//
//
//   <AngleSliderRangeInput label="Locked angle" value={45} disabled />
//
// Keyboard:
//   - Arrow Right / Arrow Up: Increase value by step
//   - Arrow Left / Arrow Down: Decrease value by step
//   - Home: Set to min value
//   - End: Set to max value
//   (All provided by native <input type="range"> behavior.)
//
// Accessibility:
//   - Implicit slider role from <input type="range">
//   - aria-label provides accessible name
//   - aria-valuemin, aria-valuemax, aria-valuenow for range semantics
//   - aria-valuetext provides human-readable value (e.g., "90°")
//
// Internationalization:
//   - Label text comes through the label prop
//   - Value text suffix (e.g., "°" or " degrees") via valueTextSuffix prop
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Use native <input type="range">, not custom slider markup
//   - The value prop must use controlled for two-way binding
//   - aria-valuetext is derived from value + valueTextSuffix
//
// References:
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

import { createEffect, createSignal, omit, onSettled, untrack, createMemo } from "solid-js";
import { afterFieldReset } from "./after-form-reset";
import { rangeLimits, steppedRangeValue } from "./range-value";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { nameWarning } from "./name-warning";

export interface AngleSliderRangeInputProps {
    class?: string;
    /** Current angle in degrees */
    value?: number;
    /** Minimum angle */
    min?: number;
    /** Maximum angle */
    max?: number;
    /** Step increment */
    step?: number;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Whether the slider is disabled */
    disabled?: boolean;
    /** Form field name */
    name?: string;
    /** Element ID */
    id?: string;
    /** Suffix for the value text (default: "°") */
    valueTextSuffix?: string;
    /** Callback when value changes. */
    onChange?: (value: number) => void;
    [key: string]: unknown;
}

export default function AngleSliderRangeInput(props: AngleSliderRangeInputProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: 0,
            min: 0,
            max: 360,
            step: 1,
            disabled: false,
            valueTextSuffix: "°" as const,
        },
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
        "name",
        "id",
        "valueTextSuffix",
        "onChange",
    );
    const limits = () => rangeLimits(p.min, p.max, 360);
    const snap = (angle: number) => steppedRangeValue(angle, limits().min, limits().max, p.step);
    const initial = untrack(() => snap(p.value));
    const [current, setCurrent] = createSignal(initial);
    const position = () => snap(current());
    // A memo, because an effect runs again whenever any prop is replaced, even to the value it already had, and that
    // would put the old value over what the person just typed or chose.
    createEffect(
        createMemo(() => p.value),
        (next) => {
            setCurrent(next);
        },
    );
    let field!: HTMLInputElement;
    const warn = nameWarning("AngleSliderRangeInput", p);
    onSettled(() => {
        const restore = () => setCurrent(field.valueAsNumber);
        restore();
        return afterFieldReset(field, restore, field);
    });

    return (
        <input
            ref={(input) => {
                field = input;
                warn(input);
            }}
            class={`angle-slider-range-input ${p.class}`}
            type="range"
            min={limits().min}
            max={limits().max}
            step={p.step}
            defaultValue={initial}
            value={position()}
            onInput={(e) => {
                if (e.currentTarget.matches(":disabled")) return;
                const next = e.currentTarget.valueAsNumber;
                setCurrent(next);
                p.onChange?.(next);
            }}
            disabled={p.disabled}
            name={p.name}
            id={p.id}
            aria-label={p.label || undefined}
            aria-valuemin={attr(limits().min)}
            aria-valuemax={attr(limits().max)}
            aria-valuenow={attr(position())}
            aria-valuetext={`${position()}${p.valueTextSuffix}`}
            {...restProps}
        />
    );
}
