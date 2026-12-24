// Autosuggest component
//
// A text input that proposes matching options as users type: the WAI-ARIA
// combobox pattern with list autocomplete. The input is the combobox; the
// suggestions are a listbox of options. The consumer computes the
// suggestions in onInput (filtering, fetching) and passes them back in
// `suggestions`; the component owns the open state, the highlight, the keys
// and the selection.
//
// Props:
//   className — string, optional. Appended to the root's class list.
//   label — string, required. Accessible name of the input and the listbox.
//   value — string, optional. The input's text, controlled when given: update it from onInput and onSelect.
//   defaultValue — string, default "". The starting text when uncontrolled.
//   suggestions — { value: string; label: string }[], default []. The options to show.
//   onInput — (query: string) => void, optional. Called as the user types.
//   onSelect — (value: string) => void, optional. Called when a suggestion is chosen.
//   placeholder — string, optional. Placeholder text.
//   name — string, optional. Form field name of the input.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <Autosuggest label="Country" suggestions={suggestions} onInput={search} onSelect={setCountry} />
//
// Keyboard:
//   - ArrowDown: open the list / highlight the next option (wraps)
//   - ArrowUp: open the list / highlight the previous option (wraps)
//   - Alt+ArrowDown: open without moving the highlight; Alt+ArrowUp: close
//   - Home / End: highlight the first / last option while the list is open
//   - Enter: choose the highlighted option
//   - Escape: close the list without choosing
//
// Accessibility:
//   - role="combobox" on the input, aria-autocomplete="list", aria-expanded,
//     aria-controls naming the listbox, aria-activedescendant naming the
//     highlighted option (which carries aria-selected="true")
//   - The list stays in the DOM, hidden while closed, so aria-controls always resolves
//
// Claude rules:
//   - Choosing an option writes its `value` into the input and closes the list
//   - The list opens only while there are suggestions; blur closes it
//   - Pressing on an option does not blur the input, so a click can choose it
//   - Uncontrolled, a form reset restores defaultValue
//
// References:
//   - WAI-ARIA APG combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import { compositeAria } from "./composite-aria";
import React, { useId, useRef, useState } from "react";

import { useFormReset } from "./form-reset";
import { autosuggestKey, suggestionIndex } from "./autosuggest-keys";
import { warnMissingName } from "./dev-warning";

export interface AutosuggestSuggestion {
    value: string;
    label: string;
}

export interface AutosuggestProps {
    className?: string;
    /** Accessible label. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** The input's text; controlled when given. */
    value?: string;
    /** The starting text when uncontrolled. */
    defaultValue?: string;
    /** The options to show. */
    suggestions?: AutosuggestSuggestion[];
    /** Called with the typed text. */
    onInput?: (query: string) => void;
    /** Called with the chosen suggestion's value. */
    onSelect?: (value: string) => void;
    /** Placeholder text. */
    placeholder?: string;
    /** Form field name. */
    name?: string;
    [key: string]: unknown;
}

export default function Autosuggest({
    className = "",
    label,
    inputId,
    labelledBy,
    value: valueProp,
    defaultValue = "",
    suggestions = [],
    onInput,
    onSelect,
    placeholder,
    name,
    ...restProps
}: AutosuggestProps) {
    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    warnMissingName(
        "Autosuggest",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const uid = useId();
    const listId = `autosuggest-list-${uid}`;
    const optionId = (index: number) => `autosuggest-option-${uid}-${index}`;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const isControlled = valueProp !== undefined;
    const value = isControlled ? valueProp : internalValue;
    const [wanted, setWanted] = useState(false);
    // Results can arrive out of order. Keep the highlight on the same option
    // after a reorder, and forget it as soon as that option disappears.
    const [activeValue, setActiveValue] = useState<string>();
    const active = suggestionIndex(suggestions, activeValue);
    if (activeValue !== undefined && active < 0) setActiveValue(undefined);

    const open = wanted && suggestions.length > 0;
    const inputRef = useRef<HTMLInputElement>(null);
    const highlighted = useRef<HTMLLIElement>(null);
    React.useLayoutEffect(() => {
        highlighted.current?.scrollIntoView?.({ block: "nearest" });
    }, [active, activeValue]);
    // React keeps a controlled field's default in step with its value, so the
    // browser's reset is a no-op: restore the starting text ourselves.
    const takeReset = useFormReset(inputRef, () => {
        if (!isControlled) setInternalValue(defaultValue);
        setWanted(false);
        setActiveValue(undefined);
    });

    function choose(index: number) {
        const suggestion = suggestions[index];
        if (!suggestion) return;
        takeReset();
        if (!isControlled) setInternalValue(suggestion.value);
        setWanted(false);
        setActiveValue(undefined);
        onSelect?.(suggestion.value);
    }

    function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
        takeReset();
        const next = event.currentTarget.value;
        if (!isControlled) setInternalValue(next);
        setWanted(true);
        setActiveValue(undefined);
        onInput?.(next);
    }

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        // Rendering may be batched, so start from a closed list on a completed reset.
        const reset = takeReset.flush();
        const action = autosuggestKey(
            event.nativeEvent,
            suggestions.length,
            reset ? false : wanted,
            reset ? -1 : active,
        );
        if (!action) return;
        if (action.kind !== "close" || open) event.preventDefault();
        if (action.kind === "close") return handleBlur();
        if (action.kind === "choose") return choose(active);
        setWanted(true);
        setActiveValue(suggestions[action.index]?.value);
    }

    function handleBlur() {
        setWanted(false);
        setActiveValue(undefined);
    }

    return (
        <div
            className={`autosuggest ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            <input
                ref={inputRef}
                className="autosuggest-input"
                type="text"
                role="combobox"
                autoComplete="off"
                id={inputId}
                {...aria.control}
                aria-autocomplete="list"
                aria-expanded={open}
                aria-controls={listId}
                aria-activedescendant={open && active >= 0 ? optionId(active) : undefined}
                placeholder={placeholder}
                name={name}
                value={value}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
            />
            <ul
                className="autosuggest-list"
                role="listbox"
                id={listId}
                {...aria.name}
                hidden={!open}
                onMouseDown={(event) => event.preventDefault()}
            >
                {suggestions.map((suggestion, index) => (
                    <li
                        key={suggestion.value}
                        ref={index === active ? highlighted : undefined}
                        className="autosuggest-option"
                        role="option"
                        id={optionId(index)}
                        aria-selected={index === active}
                        data-value={suggestion.value}
                        onClick={() => choose(index)}
                    >
                        {suggestion.label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
