// Combobox component
//
// A headless combobox combining a text input with a dropdown listbox of
// suggestions for autocomplete or type-ahead search experiences. Users type into
// the input to filter suggestions, then select from matching options in the
// dropdown. Commonly used for search fields, address inputs, tag selectors, and
// choosing from large option sets.
//
// Props:
//   class — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label on both input and listbox.
//   describedBy — string, optional. Ids put in aria-describedby on the inner input, such as Field's description and
//     error (its describedBy), which restProps cannot reach because they go to the wrapper (tasks.md P96-T17).
//   invalid — boolean, default false. Sets aria-invalid="true" on the inner input while an error is shown.
//   value — string, default "". Bindable current text input value.
//   open — boolean, default false. Bindable dropdown visibility state: pass onOpenChange too, the keys ask through it.
//   onSelect — function, optional. Called with the chosen option's data-value, else its text.
//   inputId — string, optional. The id of the inner input, for a <label for> such as Field's.
//   selected — string, default "". The chosen option's data-value (else its text); typing clears it. Pass
//     onSelectedChange to hear it change.
//   name — string, optional. When set, a hidden input carries `selected` for a form: the chosen option's value, not the
//     words in the field. A form reset puts the text and the selection back to what they were given first (P96-T45).
//   form — string, optional. The id of the form the hidden input belongs to, when the combobox sits outside it.
//   children — JSX.Element, required. Option elements rendered inside the listbox dropdown.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <Combobox label="Search" value={value} onChange={setValue} open={open} onOpenChange={setOpen}>
//     <div role="option">Option 1</div>
//   </Combobox>
//
// Examples:
//
//   <Combobox label="Select a fruit" value={value} onChange={setValue} open={open} onOpenChange={setOpen}>
//     {filtered.map((option) => (
//       <div role="option">{option}</div>
//     ))}
//   </Combobox>
//
// Keyboard:
//   - ArrowDown, ArrowUp: open on the first or last option, then move and wrap
//   - Home, End: jump to the first or last option while open
//   - Enter: choose the highlighted option
//   - Escape: close while open; left alone while closed
//   - Alt+ArrowDown opens without a highlight; Alt+ArrowUp closes
//
// Accessibility:
//   - role="combobox" on the input identifies it as a combobox widget
//   - aria-expanded reflects the open state for screen readers
//   - aria-controls links the input to the associated listbox by ID
//   - aria-autocomplete="list" indicates suggestions are provided via a list
//   - role="listbox" on the dropdown identifies selectable options
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - All option content is provided by consumers through the children prop
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Generates a unique listboxId for the aria-controls relationship
//   - Consumer is responsible for filtering options based on value
//   - combobox-keys.ts owns the keys, typing, blur and pointer: the one module the catalogs share
//
// References:
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import type { JSX } from "@solidjs/web";
import {
    omit,
    createEffect,
    createSignal,
    createUniqueId,
    onSettled,
    untrack,
    createMemo,
} from "solid-js";
import { followed } from "./followed";
import { useFormReset } from "./form-reset";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import { usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { attachCombobox, setActiveOption } from "./combobox-keys";
import { compositeAria } from "./composite-aria";

export interface ComboboxProps {
    class?: string;
    /** Accessible label. */
    label?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** The id of the inner input, for a <label for> such as Field's (its inputId). */
    inputId?: string;
    /** The chosen option's value (data-value, else its text); "" while nothing is chosen. Typing clears it. */
    selected?: string;
    /** Called when the chosen option's value changes, "" when typing clears it. */
    onSelectedChange?: (value: string) => void;
    /** Form field name: a hidden input sends the chosen option's value, not the words in the field (tasks.md P96-T45). */
    name?: string;
    /** The id of the form the hidden input belongs to, when the combobox is outside it. */
    form?: string;
    /** Ids for aria-describedby on the inner input, such as Field's describedBy (tasks.md P96-T17). */
    describedBy?: string;
    /** aria-invalid="true" on the inner input while an error is shown, such as Field's invalid. */
    invalid?: boolean;
    /** Current input value. Bindable. */
    value?: string;
    /** Whether dropdown is open. Bindable. */
    open?: boolean;
    /** Dropdown option elements. */
    children: JSX.Element;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** Callback when open changes. */
    onOpenChange?: (value: boolean) => void;
    /** Called with the chosen option's value. */
    onSelect?: (value: string) => void;
    /** How many options match the text, as the consumer counts them. */
    resultCount?: number;
    /** The count in the consumer's words, announced politely when typing pauses. */
    resultsLabel?: (count: number) => string;
    /** The consumer's words when nothing matches, shown and announced. */
    noResultsLabel?: string;
    /** How long typing must pause, in milliseconds, before the count is announced. Default 500. */
    statusDelay?: number;
    [key: string]: unknown;
}

export default function Combobox(props: ComboboxProps) {
    const p = withDefaults(
        {
            class: "" as const,
            value: "" as const,
            selected: "" as const,
            open: false,
            statusDelay: 500,
        },
        props,
    );
    const restProps = omit(
        p,
        "class",
        "label",
        "labelledBy",
        "inputId",
        "selected",
        "onSelectedChange",
        "name",
        "form",
        "describedBy",
        "invalid",
        "value",
        "open",
        "onChange",
        "onOpenChange",
        "onSelect",
        "resultCount",
        "resultsLabel",
        "noResultsLabel",
        "statusDelay",
        "children",
    );
    warnMissingName(
        "Combobox",
        p.label,
        p.inputId,
        p.labelledBy,
        p["aria-label"],
        p["aria-labelledby"],
    );
    const listboxId = `combobox-listbox-${createUniqueId()}`;
    const listboxRef: { current: HTMLDivElement | null } = { current: null };
    const inputRef: { current: HTMLInputElement | null } = { current: null };
    const [localValue, setLocalValue] = createSignal("");
    const [localOpen, setLocalOpen] = createSignal(false);
    const value = () => props.value ?? localValue();
    const open = () => props.open ?? localOpen();
    usePopoverState(listboxRef, open);

    function change(next: string) {
        if (props.value === undefined) setLocalValue(next);
        p.onChange?.(next);
    }
    function setOpen(next: boolean) {
        if (props.open === undefined) setLocalOpen(next);
        p.onOpenChange?.(next);
    }

    // The chosen option's value, cleared when the person types; a hidden input sends it with a form (P96-T45).
    const [selected, setSelectedState] = createSignal(createMemo(() => p.selected));
    const setSelected = (next: string) => {
        setSelectedState(next);
        p.onSelectedChange?.(next);
    };
    const initial = untrack(() => ({ value: p.value, selected: p.selected }));
    const takeReset = useFormReset(
        () => inputRef.current,
        () => {
            setSelected(initial.selected);
            change(initial.value);
            if (open()) setOpen(false);
            if (inputRef.current && inputRef.current.value !== initial.value)
                inputRef.current.value = initial.value;
        },
        () => p.form,
    );

    onSettled(() =>
        untrack(() =>
            attachCombobox(inputRef.current!, listboxRef.current!, {
                flushReset: takeReset.flush,
                open,
                setOpen,
                choose: (chosen) => {
                    takeReset();
                    setSelected(chosen);
                    change(chosen);
                    p.onSelect?.(chosen);
                },
            }),
        ),
    );

    // The count, or "no matches", in the consumer's words(), after typing pauses (P34-T2).
    const [status, setStatus] = createSignal("");
    const words = () =>
        p.resultCount === undefined
            ? ""
            : p.resultCount === 0
              ? (p.noResultsLabel ?? "")
              : (p.resultsLabel?.(p.resultCount) ?? "");
    createEffect(
        followed(() => [words(), open(), value(), p.statusDelay]),
        () =>
            untrack(() => {
                // Closed is free: the status is cleared at once and no timer waits (spec/headless, unused means free).
                if (!open() || !words()) {
                    setStatus("");
                    return;
                }
                const timer = setTimeout(() => setStatus(words()), p.statusDelay);
                return () => clearTimeout(timer);
            }),
    );

    // Closed from outside: no highlight survives into the next opening.
    createEffect(followed(open), () =>
        untrack(() => {
            if (!open()) setActiveOption(inputRef.current!, listboxRef.current!, null);
        }),
    );

    const aria = () =>
        compositeAria(p as Parameters<typeof compositeAria>[0], {
            label: p.label,
            inputId: p.inputId,
            labelledBy: p.labelledBy,
            describedBy: p.describedBy,
            invalid: p.invalid,
        });

    return (
        <div
            class={`combobox ${p.class}`}
            {...restProps}
            {...aria().wrapper}
        >
            <input
                // Listening on the field itself, before the keys module does: that one opens the list, and a delegated onInput
                // would come only after Solid had drawn the old value back over the keystroke (tasks.md P96-T77).
                ref={(el) => {
                    inputRef.current = el;
                    el.addEventListener("input", () => {
                        takeReset();
                        if (selected() !== "") setSelected("");
                        change(el.value);
                    });
                }}
                type="text"
                role="combobox"
                form={p.form}
                id={p.inputId}
                {...aria().control}
                // Solid writes a true boolean as an empty attribute, which says "not invalid".
                aria-invalid={attr(aria().control["aria-invalid"])}
                aria-expanded={attr(open())}
                aria-controls={listboxId}
                aria-autocomplete="list"
                value={value()}
                defaultValue={value()}
            />
            {p.name ? (
                <input
                    type="hidden"
                    name={p.name}
                    value={selected()}
                    form={p.form}
                />
            ) : null}
            <div
                ref={(el) => (listboxRef.current = el)}
                role="listbox"
                popover="manual"
                id={listboxId}
                {...aria().name}
            >
                {p.children}
            </div>
            {p.resultsLabel || p.noResultsLabel ? (
                <p
                    class="combobox-status"
                    role="status"
                    data-results={attr(p.resultCount)}
                >
                    {status()}
                </p>
            ) : null}
        </div>
    );
}
