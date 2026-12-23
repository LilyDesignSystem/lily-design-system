// CheckboxGroup component
//
// A headless fieldset container that groups related checkboxes under the ARIA
// group role. It keeps no state: the checkboxes are native, and group-level disabled is the fieldset's own. A "Select
// all" checkbox is the consumer's few lines of script (recipes/checkbox-group/select-all.html). Used when multiple related
// checkboxes need semantic grouping and accessible labelling.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a <legend> inside or aria-labelledby names the group (P85-T24). Accessible label for the checkbox group via aria-label.
//   disabled — boolean, default false. Disables the entire group via fieldset disabled.
//   children — ReactNode, required. Checkbox elements to render inside the fieldset.
//   ...restProps — additional HTML attributes spread onto the <fieldset>.
//
// Syntax:
//   <CheckboxGroup label="Features">{children}</CheckboxGroup>
//
// Examples:
//
//   <CheckboxGroup label="Features">
//     <label><input type="checkbox" name="features" value="wifi" /> Wi-Fi</label>
//     <label><input type="checkbox" name="features" value="bluetooth" /> Bluetooth</label>
//     <label><input type="checkbox" name="features" value="gps" /> GPS</label>
//   </CheckboxGroup>
//
//   <CheckboxGroup label="Toppings" disabled>
//     <label><input type="checkbox" name="toppings" value="cheese" /> Cheese</label>
//   </CheckboxGroup>
//
// Keyboard:
//   - Tab: moves focus between checkboxes within the group (native behavior)
//   - Space: toggles the focused checkbox checked state (native behavior)
//
// Accessibility:
//   - role="group" identifies the fieldset as a group of related checkboxes
//   - aria-label provides an accessible name so screen readers announce the group purpose
//   - Native <fieldset> disabled attribute propagates to all child inputs
//
// Internationalization:
//   - The label prop is the only text; all option labels come through children
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No internal state management; checkbox selection handled by native checkbox behavior
//   - Consumer provides checkbox inputs as children, typically wrapped in <label> elements
//
// References:
//   - WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

import { resolveLabel } from "./resolve-label";
import React from "react";
import { useNameWarning } from "./name-warning";

export interface CheckboxGroupProps {
    className?: string;
    /** Accessible label for the group. Optional when a <legend> inside or aria-labelledby names the group; an empty label renders no aria-label (tasks.md P85-T24). */
    label?: string;
    /** Disables the entire group. */
    disabled?: boolean;
    /** Checkbox elements. */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function CheckboxGroup({
    className = "",
    label,
    disabled = false,
    children,
    ...restProps
}: CheckboxGroupProps) {
    const setField = useNameWarning<HTMLFieldSetElement>("CheckboxGroup", label, restProps);
    return (
        <fieldset
            className={`checkbox-group ${className}`}
            role="group"
            disabled={disabled}
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        >
            {children}
        </fieldset>
    );
}
