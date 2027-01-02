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
//   class — string, optional. Appended to the root's class list.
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

import { omit, createMemo, createSignal, createUniqueId, createEffect, untrack } from "solid-js";
import { followed } from "./followed";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { useFormReset } from "./form-reset";
import { autosuggestKey, suggestionIndex } from "./autosuggest-keys";
import { warnMissingName } from "./dev-warning";
import { compositeAria } from "./composite-aria";

export interface AutosuggestSuggestion {
    value: string;
    label: string;
}

export interface AutosuggestProps {
    class?: string;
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

export default function Autosuggest(props: AutosuggestProps) {
    const p = withDefaults(
        {
            class: "" as const,
            defaultValue: "" as const,
            suggestions: [] as NonNullable<AutosuggestProps["suggestions"]>,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "inputId",
        "labelledBy",
        "value",
        "defaultValue",
        "suggestions",
        "onInput",
        "onSelect",
        "placeholder",
        "name",
    );
    warnMissingName(
        "Autosuggest",
        p.label,
        p.inputId,
        p.labelledBy,
        p["aria-label"],
        p["aria-labelledby"],
    );
    const uid = createUniqueId();
    const listId = () => `autosuggest-list-${uid}`;
    const optionId = (index: number) => `autosuggest-option-${uid}-${index}`;
    const [internalValue, setInternalValue] = createSignal(untrack(() => p.defaultValue));
    const isControlled = () => p.value !== undefined;
    const value = () => (isControlled() ? p.value : internalValue());
    const [wanted, setWanted] = createSignal(false);
    let list: HTMLUListElement | undefined;
    const [activeValue, setActiveValue] = createSignal<string | undefined>(undefined);
    const active = createMemo(() => suggestionIndex(p.suggestions, activeValue()));
    createEffect(followed(active), (index) => {
        if (index < 0) setActiveValue(undefined);
        else list?.children[index]?.scrollIntoView?.({ block: "nearest" });
    });
    const open = () => wanted() && p.suggestions.length > 0;
    const inputRef: { current: HTMLInputElement | null } = { current: null };
    // React keeps a controlled field's default in step with its value(), so the
    // browser's reset is a no-op: restore the starting text ourselves.
    const takeReset = useFormReset(
        () => inputRef.current,
        () => {
            if (!isControlled()) setInternalValue(p.defaultValue);
            setWanted(false);
            setActiveValue(undefined);
        },
    );

    function choose(index: number) {
        const suggestion = p.suggestions[index];
        if (!suggestion) return;
        takeReset();
        if (!isControlled()) setInternalValue(suggestion.value);
        setWanted(false);
        setActiveValue(undefined);
        p.onSelect?.(suggestion.value);
    }

    function handleChange(event: Event & { currentTarget: HTMLInputElement }) {
        takeReset();
        const next = event.currentTarget.value;
        if (!isControlled()) setInternalValue(next);
        setWanted(true);
        setActiveValue(undefined);
        p.onInput?.(next);
    }

    function handleKeyDown(event: KeyboardEvent) {
        // Rendering may be batched, so start from a closed list on a completed reset.
        const reset = takeReset.flush();
        const action = autosuggestKey(
            event,
            p.suggestions.length,
            reset ? false : wanted(),
            reset ? -1 : active(),
        );
        if (!action) return;
        if (action.kind !== "close" || open()) event.preventDefault();
        if (action.kind === "close") return handleBlur();
        if (action.kind === "choose") return choose(active());
        setWanted(true);
        setActiveValue(p.suggestions[action.index]?.value);
    }

    function handleBlur() {
        setWanted(false);
        setActiveValue(undefined);
    }

    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
        });

    return (
        <div
            class={`autosuggest ${p.class}`}
            {...restProps}
            {...aria().wrapper}
        >
            <input
                ref={(el) => (inputRef.current = el)}
                class="autosuggest-input"
                type="text"
                role="combobox"
                autocomplete="off"
                id={p.inputId}
                {...aria().control}
                // Solid writes a true boolean as an empty attribute, which says "not invalid".
                aria-invalid={attr(aria().control["aria-invalid"])}
                aria-autocomplete="list"
                aria-expanded={attr(open())}
                aria-controls={listId()}
                aria-activedescendant={open() && active() >= 0 ? optionId(active()) : undefined}
                placeholder={p.placeholder}
                name={p.name}
                value={value()}
                defaultValue={value()}
                onInput={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
            />
            <ul
                ref={(el) => {
                    list = el;
                }}
                class="autosuggest-list"
                role="listbox"
                id={listId()}
                {...aria().name}
                hidden={!open()}
                onMouseDown={(event) => event.preventDefault()}
            >
                {p.suggestions.map((suggestion, index) => (
                    <li
                        class="autosuggest-option"
                        role="option"
                        id={optionId(index)}
                        aria-selected={attr(index === active())}
                        data-value={attr(suggestion.value)}
                        onClick={() => choose(index)}
                    >
                        {suggestion.label}
                    </li>
                ))}
            </ul>
        </div>
    );
}
