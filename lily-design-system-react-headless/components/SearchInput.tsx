// SearchInput component
//
// A headless search field using the native HTML <input type="search"> element.
// Provides semantic search meaning and may trigger browser-specific behaviors
// such as a clear button, search icon, or search-optimized mobile keyboard.
// Commonly used for site-wide search bars, filtering lists, and query entry.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — optional. Omit for native editing and form reset, or update it from onChange.
//   required — boolean, default false. Whether the field must be filled before form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <SearchInput label="Search" value={value} onChange={setValue} />
//
// Examples:
//
//   <SearchInput label="Filter products" value={query} onChange={setQuery} required />
//
//
//   <SearchInput label="Search articles" value={value} onChange={setValue} placeholder="Type to search..." name="q" />
//
// Keyboard:
//   - Escape: clears text that is there, in every browser (Firefox does not natively), firing `input` (so onChange gets
//     ""), and stops there so a parent dialog or popup stays open; Escape on an empty field passes through, so a second
//     Escape closes the dialog (tasks.md P96-T53, as in the Svelte catalog). Not when disabled or read-only, or when the
//     consumer's onKeyDown prevented it.
//   - Enter: submits the containing form (standard input behavior)
//
// Accessibility:
//   - aria-label provides the accessible name since there is no visible <label> element
//   - Native <input type="search"> has implicit search semantics
//
// Internationalization:
//   - The label prop externalizes the accessible name for localization
//   - Placeholder text should be provided via restProps for localization
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value uses controlled for two-way binding with value + onChange
//   - No visible <label> element — relies on aria-label
//
// References:
//   - MDN input type="search": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/search
//   - WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/

import { resolveLabel } from "./resolve-label";
import React from "react";
import { useNameWarning } from "./name-warning";

export interface SearchInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Controlled value. For native editing omit value and optionally pass defaultValue. */
    value?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** Called first on each key press; preventing the default keeps Escape from clearing. */
    onKeyDown?: (event: React.KeyboardEvent<HTMLInputElement>) => void;
    [key: string]: unknown;
}

export default function SearchInput({
    className = "",
    label,
    value,
    required = false,
    disabled = false,
    onChange,
    onKeyDown,
    ...restProps
}: SearchInputProps) {
    const setField = useNameWarning<HTMLInputElement>("SearchInput", label, restProps);

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        onKeyDown?.(event);
        const input = event.currentTarget;
        if (
            event.key !== "Escape" ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229 ||
            event.repeat
        )
            return;
        if (input.value === "" || input.matches(":disabled") || input.readOnly) return;
        event.preventDefault();
        event.stopPropagation();
        // The prototype's setter, not `input.value = ""`: React tracks the value through the element's own setter, and
        // would see no change and call no onChange.
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "");
        input.dispatchEvent(new Event("input", { bubbles: true, composed: true }));
    }

    return (
        <input
            className={`search-input ${className}`}
            value={value}
            onChange={(e) => onChange?.(e.target.value)}
            onKeyDown={handleKeyDown}
            required={required}
            disabled={disabled}
            {...restProps}
            type="search"
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={setField}
        />
    );
}
