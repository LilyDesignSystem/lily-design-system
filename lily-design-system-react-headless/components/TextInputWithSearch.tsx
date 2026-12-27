// TextInputWithSearch component
//
// A headless component that wraps a native <input type="text"> and
// <button type="button"> inside a <div role="search">. The search button
// triggers a callback with the current input value. Pressing Enter in the
// input also triggers the search. Useful for search bars, filter inputs,
// lookup fields, and any interface with an explicit search action.
//
// Props:
//   className — string, optional. CSS class name.
//   label — accessible name for the search region when no visible heading labels it.
//   inputLabel — string, required. No default: the words are yours. Accessible name for the text input.
//   searchLabel — string, required. No default: the words are yours. Accessible label and text for the search button.
//   value — optional controlled query. Omit for native editing.
//   placeholder — string, optional. Placeholder text for the input.
//   onChange — (value: string) => void, optional. Callback when input value changes.
//   onSearch — (value: string) => void, optional. Callback when search is triggered.
//   required — boolean, default false. Whether the input is required.
//   disabled — boolean, default false. Whether the input and button are disabled.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <TextInputWithSearch label="Site search" inputLabel="Search terms" searchLabel="Search"
//       onSearch={handleSearch} />
//
// Keyboard:
//   - Tab: Moves focus between input and search button
//   - Enter in input: Triggers search
//   - Enter/Space on button: Triggers search
//
// Accessibility:
//   - role="search" on wrapper for search landmark
//   - aria-label on region, input, and button
//
// Internationalization:
//   - label, inputLabel, searchLabel, placeholder are the only user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - restProps spread onto the wrapper <div>, not the input
//
// References:
//   - WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search

import React from "react";
import { searchValue } from "./search-action";
import { warnMissingName } from "./dev-warning";

export interface TextInputWithSearchProps {
    className?: string;
    /** Accessible name for the search region */
    label?: string;
    /** Accessible name for the text input */
    inputLabel: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Accessible label and text for the search button */
    searchLabel: string;
    /** Optional controlled value. Omit for native text editing. */
    value?: string;
    /** Placeholder text for the input */
    placeholder?: string;
    /** Callback when input value changes */
    onChange?: (value: string) => void;
    /** Callback when search is triggered */
    onSearch?: (value: string) => void;
    /** Whether the input is required */
    required?: boolean;
    /** Whether the input and button are disabled */
    disabled?: boolean;
    [key: string]: unknown;
}

export default function TextInputWithSearch({
    className = "",
    label,
    inputLabel,
    name,
    form,
    searchLabel,
    value,
    placeholder = undefined,
    onChange,
    onSearch,
    required = false,
    disabled = false,
    ...restProps
}: TextInputWithSearchProps) {
    warnMissingName(
        "TextInputWithSearch",
        label,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const field = React.useRef<HTMLInputElement>(null);

    function handleSearch(
        event: React.KeyboardEvent<HTMLInputElement> | React.MouseEvent<HTMLButtonElement>,
    ) {
        const query = searchValue(field.current, event);
        if (query === undefined) return;
        onSearch?.(query);
    }

    return (
        <div
            className={`text-input-with-search ${className}`}
            role="search"
            aria-label={label || undefined}
            {...restProps}
        >
            <input
                name={name}
                form={form}
                ref={field}
                type="text"
                aria-label={inputLabel}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange?.(e.target.value)}
                onKeyDown={handleSearch}
                required={required}
                disabled={disabled}
            />
            <button
                type="button"
                aria-label={searchLabel}
                onClick={handleSearch}
                disabled={disabled}
            >
                {searchLabel}
            </button>
        </div>
    );
}
