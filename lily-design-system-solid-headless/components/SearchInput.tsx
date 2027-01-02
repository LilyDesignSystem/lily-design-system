// SearchInput component
//
// A headless search field using the native HTML <input type="search"> element.
// Provides semantic search meaning and may trigger browser-specific behaviors
// such as a clear button, search icon, or search-optimized mobile keyboard.
// Commonly used for site-wide search bars, filtering lists, and query entry.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current search text; bindable with value + onChange.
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
//   - Escape: clears text that is there, in every browser, calling onChange with "", and stops
//     there so a dialog or popup around it stays open; on an empty field it passes through. The consumer's onKeyDown runs
//     first and can keep the text by preventing the default (tasks.md P96-T60)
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

import { omit } from "solid-js";
import { withDefaults } from "./defaults";
import { nameWarning } from "./name-warning";
import { clearOnEscape } from "./search-escape";

export interface SearchInputProps {
    class?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
    /** Current value. Bindable. */
    value?: string;
    /** Whether required. */
    required?: boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** Called first on each key press; preventing the default keeps Escape from clearing. */
    onKeyDown?: (event: KeyboardEvent) => void;
    [key: string]: unknown;
}

export default function SearchInput(props: SearchInputProps) {
    const p = withDefaults(
        { class: "" as const, value: "" as const, required: false, disabled: false },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "required",
        "disabled",
        "onChange",
        "onKeyDown",
        "ref",
    );
    const named = nameWarning("SearchInput", p);
    // A listener on the input itself: Solid delegates onKeyDown to the document, too late to stop a parent's own.
    const attach = (input: HTMLInputElement) => {
        named(input);
        input.addEventListener("keydown", (event) => {
            p.onKeyDown?.(event);
            clearOnEscape(event);
        });
        const own = p.ref;
        if (typeof own === "function") own(input);
    };
    return (
        <input
            ref={attach}
            class={`search-input ${p.class}`}
            type="search"
            aria-label={p.label || undefined}
            /* Only a value the app gave is written: Solid puts it back on every update, which would wipe typed text. */
            {...(props.value === undefined ? {} : { value: p.value, defaultValue: p.value })}
            onInput={(e) => p.onChange?.(e.currentTarget.value)}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
