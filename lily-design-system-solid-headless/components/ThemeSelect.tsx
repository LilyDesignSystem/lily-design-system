// ThemeSelect component
//
// A headless theme selection control that renders a native <select> dropdown
// for choosing between visual themes or color schemes. Commonly used for
// light, dark, high-contrast, or system-default theme options. The consumer
// provides <option> elements as children and is responsible for applying the
// selected theme value to the page.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Bindable selected theme; supports value + onChange.
//   children — JSX.Element, required. ThemeSelectOption elements representing available themes.
//   ...restProps — additional HTML attributes spread onto the <select>.
//
// Syntax:
//   <ThemeSelect label="Theme" value={value} onChange={setValue}>...</ThemeSelect>
//
// Examples:
//
//   <ThemeSelect label="Color scheme" value={theme} onChange={setTheme}>
//     <ThemeSelectOption value="light">Light</ThemeSelectOption>
//     <ThemeSelectOption value="dark">Dark</ThemeSelectOption>
//     <ThemeSelectOption value="high-contrast">High Contrast</ThemeSelectOption>
//     <ThemeSelectOption value="system">System Default</ThemeSelectOption>
//   </ThemeSelect>
//
// Keyboard:
//   - Tab: moves focus to the select element (native behavior)
//   - Space/Enter: opens the dropdown (native behavior)
//   - ArrowUp/ArrowDown: navigates through options (native behavior)
//   - Escape: closes the dropdown (native behavior)
//
// Accessibility:
//   - aria-label={label} provides an accessible name since no visible <label> is included
//
// Internationalization:
//   - The label prop accepts any translated string
//   - Option text is consumer-provided and can be localized
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Consumer applies the selected theme value to the page
//   - Uses controlled for two-way data binding on value
//
// References:
//   - MDN select element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select
//   - WCAG 1.4.12 Text Spacing: https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html

import type { JSX } from "@solidjs/web";
import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { useFormReset } from "./form-reset";
export interface ThemeSelectProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Selected theme. Bindable. */
    value?: string;
    /** ThemeSelectOption elements. */
    children: JSX.Element;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    [key: string]: unknown;
}

export default function ThemeSelect(props: ThemeSelectProps) {
    const p = withDefaults({ class: "" as const, value: "" as const }, props);
    const restProps = omit(p, "class", "label", "value", "onChange", "children");
    // A form reset puts a select back to its options' selected attributes, which Solid never writes (it sets the
    // value property), so the reset would show another option than the one bound. Put the bound value back.
    let selectEl: HTMLSelectElement | undefined;
    useFormReset(
        () => selectEl,
        () => {
            if (selectEl) selectEl.value = String(p.value ?? "");
        },
    );
    return (
        <select
            ref={(el) => (selectEl = el)}
            class={`theme-select ${p.class}`}
            aria-label={p.label || undefined}
            value={p.value}
            onChange={(e) => p.onChange?.(e.currentTarget.value)}
            {...restProps}
        >
            {p.children}
        </select>
    );
}
