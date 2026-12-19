// Combobox component
//
// A headless combobox combining a text input with a dropdown listbox of
// suggestions for autocomplete or type-ahead search experiences. Users type into
// the input to filter suggestions, then select from matching options in the
// dropdown. Commonly used for search fields, address inputs, tag selectors, and
// choosing from large option sets.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label on both input and listbox.
//   describedBy — string, optional. Ids put in aria-describedby on the inner input, such as Field's description and
//     error (its describedBy), which restProps cannot reach because they go to the wrapper (tasks.md P96-T17).
//   invalid — boolean, default false. Sets aria-invalid="true" on the inner input while an error is shown.
//   value — string, default "". Bindable current text input value.
//   open — boolean, default false. Bindable dropdown visibility state: pass onOpenChange too, the keys ask through it.
//   onSelect — function, optional. Called with the chosen option's data-value, else its text.
//   children — ReactNode, required. Option elements rendered inside the listbox dropdown.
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
//   - The opening that typing asks for is applied with React's onChange, in the same render as the new text, so the
//     keystroke that opens the list is kept in a controlled field (tasks.md P96-T53)
//
// References:
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import React, { useId } from "react";
import { usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { attachCombobox, setActiveOption } from "./combobox-keys";

export interface ComboboxProps {
    className?: string;
    /** Accessible label. */
    label?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** The id of the inner input, for a <label for> such as Field's (its inputId). */
    inputId?: string;
    /** Ids for aria-describedby on the inner input, such as Field's describedBy (tasks.md P96-T17). */
    describedBy?: string;
    /** aria-invalid="true" on the inner input while an error is shown, such as Field's invalid. */
    invalid?: boolean;
    /** Current input value. Bindable. */
    value?: string;
    /** Whether dropdown is open. Bindable. */
    open?: boolean;
    /** Dropdown option elements. */
    children: React.ReactNode;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** Callback when open changes. */
    onOpenChange?: (value: boolean) => void;
    /** Called with the chosen option's value. */
    onSelect?: (value: string) => void;
    /** The chosen option's value (data-value, else its text); "" while nothing is chosen. Typing clears it. */
    selected?: string;
    /** Called when the chosen option's value changes, "" when typing clears it. */
    onSelectedChange?: (value: string) => void;
    /** Form field name: a hidden input sends the chosen option's value, not the words in the field (tasks.md P96-T45). */
    name?: string;
    /** The id of the form the hidden input belongs to, when the combobox is outside it. */
    form?: string;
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

export default function Combobox({
    className = "",
    label,
    labelledBy,
    inputId,
    describedBy,
    invalid = false,
    value = "",
    open = false,
    onChange,
    onOpenChange,
    onSelect,
    selected: selectedProp = "",
    onSelectedChange,
    name,
    form,
    resultCount,
    resultsLabel,
    noResultsLabel,
    statusDelay = 500,
    children,
    ...restProps
}: ComboboxProps) {
    warnMissingName(
        "Combobox",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const listboxId = `combobox-listbox-${useId()}`;
    const listboxRef = React.useRef<HTMLDivElement>(null);
    usePopoverState(listboxRef, open);

    const inputRef = React.useRef<HTMLInputElement>(null);
    // The module's listeners stay for the component's life, so they read the latest props from here.
    const [selected, setSelectedState] = React.useState(selectedProp);
    React.useEffect(() => setSelectedState(selectedProp), [selectedProp]);
    const latest = React.useRef({ open, onChange, onOpenChange, onSelect, onSelectedChange });
    latest.current = { open, onChange, onOpenChange, onSelect, onSelectedChange };
    const setSelected = (next: string) => {
        setSelectedState(next);
        latest.current.onSelectedChange?.(next);
    };

    // Form reset: put the text and the selection back to what they were given first, one tick after `reset`, unless the
    // reset was cancelled (tasks.md P96-T45).
    const field = React.useRef<HTMLInputElement>(null);
    const initial = React.useRef({ value, selected: selectedProp });
    React.useEffect(() => {
        const owner = field.current?.form;
        if (!owner) return;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const onReset = (event: Event) => {
            clearTimeout(timer);
            timer = setTimeout(() => {
                if (event.defaultPrevented) return;
                setSelectedState(initial.current.selected);
                latest.current.onSelectedChange?.(initial.current.selected);
                latest.current.onChange?.(initial.current.value);
            }, 0);
        };
        owner.addEventListener("reset", onReset);
        return () => {
            clearTimeout(timer);
            owner.removeEventListener("reset", onReset);
        };
    }, [name, form]);

    // Typing opens the list, but combobox-keys.ts asks from its own input listener, which runs before React's onChange.
    // Applied there, the open state would render with the old text, and React would put the old text back into the field
    // and lose the keystroke (tasks.md P96-T53). So while an input event is being dispatched the opening waits for
    // onChange, which applies it with the new text in one render; a timer applies it if onChange never comes.
    const typing = React.useRef(false);
    const pendingOpen = React.useRef(false);
    const applyPendingOpen = () => {
        typing.current = false;
        if (!pendingOpen.current) return;
        pendingOpen.current = false;
        if (!latest.current.open) latest.current.onOpenChange?.(true);
    };
    React.useEffect(() => {
        const input = inputRef.current!;
        let timer: ReturnType<typeof setTimeout> | undefined;
        // Added before combobox-keys' listener, so it runs first.
        const onInput = () => {
            typing.current = true;
            clearTimeout(timer);
            timer = setTimeout(applyPendingOpen, 0);
        };
        input.addEventListener("input", onInput);
        const detach = attachCombobox(input, listboxRef.current!, {
            open: () => latest.current.open,
            setOpen: (next) => {
                if (next && typing.current) pendingOpen.current = true;
                else {
                    if (!next) pendingOpen.current = false;
                    latest.current.onOpenChange?.(next);
                }
            },
            choose: (chosen) => {
                setSelectedState(chosen);
                latest.current.onSelectedChange?.(chosen);
                latest.current.onChange?.(chosen);
                latest.current.onSelect?.(chosen);
            },
        });
        return () => {
            clearTimeout(timer);
            input.removeEventListener("input", onInput);
            detach();
        };
    }, []);

    // The count, or "no matches", in the consumer's words, after typing pauses (P34-T2).
    const [status, setStatus] = React.useState("");
    const words =
        resultCount === undefined
            ? ""
            : resultCount === 0
              ? (noResultsLabel ?? "")
              : (resultsLabel?.(resultCount) ?? "");
    React.useEffect(() => {
        // Closed is free: the status is cleared at once and no timer waits (spec/headless, unused means free).
        if (!open) {
            setStatus("");
            return;
        }
        const timer = setTimeout(() => setStatus(words), statusDelay);
        return () => clearTimeout(timer);
    }, [words, open, value, statusDelay]);

    // Closed from outside: no highlight survives into the next opening.
    React.useEffect(() => {
        if (!open) setActiveOption(inputRef.current!, listboxRef.current!, null);
    }, [open]);

    return (
        <div
            className={`combobox ${className}`}
            {...restProps}
        >
            <input
                ref={inputRef}
                type="text"
                role="combobox"
                id={inputId}
                aria-labelledby={labelledBy}
                aria-label={label || undefined}
                aria-describedby={describedBy || undefined}
                aria-invalid={invalid || undefined}
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                value={value}
                onChange={(e) => {
                    if (selected !== "") setSelected("");
                    onChange?.(e.target.value);
                    applyPendingOpen();
                }}
            />
            {name ? (
                <input
                    ref={field}
                    type="hidden"
                    name={name}
                    value={selected}
                    form={form}
                />
            ) : null}
            <div
                ref={listboxRef}
                role="listbox"
                popover="manual"
                id={listboxId}
                aria-labelledby={labelledBy}
                aria-label={label || undefined}
            >
                {children}
            </div>
            {resultsLabel || noResultsLabel ? (
                <p
                    className="combobox-status"
                    role="status"
                    data-results={resultCount}
                >
                    {status}
                </p>
            ) : null}
        </div>
    );
}
