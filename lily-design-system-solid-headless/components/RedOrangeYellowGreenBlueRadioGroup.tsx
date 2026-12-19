// RedOrangeYellowGreenBlueRadioGroup component
//
// A headless fieldset container that groups related radio buttons under the ARIA
// radiogroup role. It renders a <fieldset> with role="radiogroup" and an accessible
// label, enabling screen readers to communicate the relationship between individual
// radio options. Used when a set of mutually exclusive options is needed, such as
// selecting a size, choosing a shipping method, or picking a preference.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a <legend> inside or aria-labelledby names the group (P85-T24). Accessible label for the radio group via aria-label.
//   children — JSX.Element, required. Radio button elements to render inside the fieldset.
//   ...restProps — additional HTML attributes spread onto the <fieldset>.
//
// Syntax:
//   <RedOrangeYellowGreenBlueRadioGroup label="Size">{children}</RedOrangeYellowGreenBlueRadioGroup>
//
// Examples:
//
//   <RedOrangeYellowGreenBlueRadioGroup label="Size">
//     <label><input type="radio" name="size" value="s" /> Small</label>
//     <label><input type="radio" name="size" value="m" /> Medium</label>
//     <label><input type="radio" name="size" value="l" /> Large</label>
//   </RedOrangeYellowGreenBlueRadioGroup>
//
// Keyboard:
//   - Tab: moves focus into the radio group (to selected or first option)
//   - Arrow Up / Arrow Down: moves selection between radio buttons (native behavior)
//   - Space: selects the focused radio button (native behavior)
//
// Accessibility:
//   - role="radiogroup" identifies the fieldset as a group of radio buttons
//   - aria-label provides an accessible name so screen readers announce the group purpose
//   - Native <fieldset> provides semantic grouping
//
// Internationalization:
//   - The label prop is the only text; all option labels come through children
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No internal state management; radio selection handled by native radio behavior
//   - Consumer provides radio inputs as children, typically wrapped in <label> elements
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
//   - WAI-ARIA Authoring Practices - Radio Group: https://www.w3.org/WAI/ARIA/apg/patterns/radio/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { nameWarning } from "./name-warning";

export interface RedOrangeYellowGreenBlueRadioGroupProps {
    class?: string;
    /** Accessible label for the group. Optional when a <legend> inside or aria-labelledby names the group; an empty label renders no aria-label (tasks.md P85-T24). */
    label?: string;
    /** Radio button elements. */
    children: JSX.Element;
    [key: string]: unknown;
}

export default function RedOrangeYellowGreenBlueRadioGroup(
    props: RedOrangeYellowGreenBlueRadioGroupProps,
) {
    const p = withDefaults({ class: "" as const }, props);
    const restProps = omit(p, "class", "label", "children");
    return (
        <fieldset
            ref={nameWarning("RedOrangeYellowGreenBlueRadioGroup", p)}
            class={`red-orange-yellow-green-blue-radio-group ${p.class}`}
            role="radiogroup"
            aria-label={p.label || undefined}
            {...restProps}
        >
            {p.children}
        </fieldset>
    );
}
