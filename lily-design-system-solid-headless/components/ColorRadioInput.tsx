// ColorRadioInput component
//
// A headless bare <input type="radio"> element for one choice of a color swatch, carrying data-color and the --color-radio-input-color custom property for consumer CSS, without a wrapping label, designed
// for custom radio group layouts where labels are provided separately or by a
// parent component. It uses aria-label for accessible naming. Useful in custom
// card selection interfaces, segmented controls, and layouts where the radio
// button and its label need independent positioning or styling.
//
// Props:
//   class — string, optional. CSS class name.
//   color — string, required. The CSS colour: data-color and --color-radio-input-color; also the default value.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   name — string, optional. Radio group name for mutual exclusion.
//   value — string, optional. The value representing this radio option.
//   checked — boolean, default false. Whether this radio button is selected.
//   disabled — boolean, default false. Whether the radio button is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <ColorRadioInput label="Blue" color="#005eb8" name="choice" value="blue" />
//
// Examples:
//
//   <ColorRadioInput label="Blue" color="#005eb8" name="choice" value="blue" />
//
//
//   <ColorRadioInput label="Blue" color="#005eb8" name="colour" value="blue" checked />
//   <ColorRadioInput label="Green" color="#007f3b" name="colour" value="green" />
//   <ColorRadioInput label="Red" color="#d5281b" name="colour" value="red" />
//
// Keyboard:
//   - Tab: moves focus to the selected radio in the group (or first if none selected)
//   - Arrow Up / Arrow Left: moves selection to the previous radio in the group
//   - Arrow Down / Arrow Right: moves selection to the next radio in the group
//   - Space: selects the focused radio button if not already selected
//
// Accessibility:
//   - aria-label provides an accessible name since no visible <label> is included
//   - Native radio input provides built-in role="radio" semantics
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Do not wrap in a <div> or <label> — renders a bare <input> element
//   - Does not use controlled for checked; consumers use event handlers or bind directly
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
//   - MDN input type="radio": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface ColorRadioInputProps {
    class?: string;
    /** Accessible label. */
    color: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Radio group name. */
    name?: string;
    /** Value for this option. */
    value?: string;
    /** Whether checked. */
    checked?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when checked changes. */
    onChange?: (event: Event) => void;
    [key: string]: unknown;
}

export default function ColorRadioInput(props: ColorRadioInputProps) {
    const p = withDefaults({ class: "" as const, checked: false, disabled: false }, props);
    const restProps = omit(
        p,
        "class",
        "color",
        "label",
        "name",
        "value",
        "checked",
        "disabled",
        "onChange",
    );
    // Uncontrolled: the browser owns the group's selection, so arrow keys, the
    // one-of-a-group rule and form reset (back to the initial `checked`) all
    // work natively. A per-radio copy of the state drifted from the group.
    const handleChange = (e: Event) => {
        p.onChange?.(e);
    };

    return (
        <input
            class={`color-radio-input ${p.class}`}
            type="radio"
            aria-label={p.label || undefined}
            name={p.name}
            value={p.value ?? p.color}
            data-color={attr(p.color)}
            style={{ "--color-radio-input-color": p.color } as JSX.CSSProperties}
            defaultChecked={p.checked}
            disabled={p.disabled}
            onChange={handleChange}
            {...restProps}
        />
    );
}
