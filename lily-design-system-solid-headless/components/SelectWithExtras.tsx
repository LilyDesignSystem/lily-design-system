// SelectWithExtras component
//
// A headless enhanced select that wraps a native <select> element with optional
// content areas before and after it. Allows consumers to place supplementary
// elements such as icons, flags, status indicators, or helper text alongside
// the select without breaking its accessibility. Preserves full native select
// behavior including keyboard navigation and form submission.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible label for the select via aria-label.
//   value — string, default "". Currently selected value; bindable with value + onChange.
//   required — boolean, default false. Whether the select is required for form validation.
//   disabled — boolean, default false. Whether the select is disabled.
//   children — JSX.Element, required. <option> elements for the select.
//   before — JSX.Element, optional. Content rendered before the select element.
//   after — JSX.Element, optional. Content rendered after the select element.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <SelectWithExtras label="Country" value={value} onChange={setValue}>
//     <option value="us">USA</option>
//   </SelectWithExtras>
//
// Examples:
//
//   <SelectWithExtras label="Country" value={value} onChange={setValue}
//     before={<span>Flag:</span>}>
//     <option value="us">USA</option>
//     <option value="uk">United Kingdom</option>
//   </SelectWithExtras>
//
//
//   <SelectWithExtras label="Unit" value={unit} onChange={setUnit}
//     after={<span>selected</span>}>
//     <option value="kg">Kilograms</option>
//     <option value="lb">Pounds</option>
//   </SelectWithExtras>
//
// Keyboard:
//   - Tab: moves focus to the native select element
//   - Arrow Up/Down: navigates between options (native select behavior)
//   - Space/Enter: opens the dropdown (native select behavior)
//   - Escape: closes the dropdown (native select behavior)
//
// Accessibility:
//   - aria-label on the <select> provides the accessible name
//   - Native <select> semantics are fully preserved
//
// Internationalization:
//   - The label prop externalizes the accessible name for localization
//   - Before/after prop content is consumer-provided for localization
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value uses controlled for two-way binding with value + onChange
//   - restProps spread onto the wrapper <div>, not the <select>
//   - Before/after props are conditionally rendered only when provided
//
// References:
//   - HTML <select> element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
//   - WAI-ARIA Listbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/listbox/

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { warnMissingName } from "./dev-warning";
import { useFormReset } from "./form-reset";
import { compositeAria } from "./composite-aria";
import { attr } from "./attr";

export interface SelectWithExtrasProps {
    class?: string;
    /** Accessible label. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Submission name of the inner select. */
    name?: string;
    /** Id of an external form that owns the select. */
    form?: string;
    /** Selected value. Bindable. */
    value?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Option elements. */
    children: JSX.Element;
    /** Content before the select. */
    before?: JSX.Element;
    /** Content after the select. */
    after?: JSX.Element;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function SelectWithExtras(props: SelectWithExtrasProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, required: false, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "inputId",
        "labelledBy",
        "name",
        "form",
        "value",
        "required",
        "disabled",
        "before",
        "after",
        "onChange",
        "children",
    );
    warnMissingName(
        "SelectWithExtras",
        p.label,
        p.inputId,
        p.labelledBy,
        p["aria-label"],
        p["aria-labelledby"],
    );
    // A form reset puts a select back to its options' selected attributes, which Solid never writes (it sets the
    // value property), so the reset would show another option than the one bound. Put the bound value back.
    let selectEl: HTMLSelectElement | undefined;
    useFormReset(
        () => selectEl,
        () => {
            if (selectEl) selectEl.value = String(p.value ?? "");
        },
    );
    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
        });

    return (
        <div
            class={`select-with-extras ${p.class}`}
            {...restProps}
            {...aria().wrapper}
        >
            {p.before && p.before}
            <select
                ref={(el) => (selectEl = el)}
                id={p.inputId}
                name={p.name}
                form={p.form}
                {...aria().control}
                // Solid writes a true boolean as an empty attribute, which says "not invalid".
                aria-invalid={attr(aria().control["aria-invalid"])}
                value={p.value}
                onChange={(e) => p.onChange?.(e.currentTarget.value)}
                required={p.required}
                disabled={p.disabled}
            >
                {p.children}
            </select>
            {p.after && p.after}
        </div>
    );
}
