import React, { useId } from "react";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { useFollowedProp } from "./followed-prop";
import { usePopoverState } from "./Popover";
import { warnMissingName } from "./dev-warning";
import { attachCombobox, setActiveOption, availableOption } from "./combobox-keys";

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
    value: valueProp,
    open: openProp,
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
    const aria = compositeAria(restProps, { label, inputId, labelledBy, describedBy, invalid });
    warnMissingName(
        "Combobox",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const [query, setQuery] = React.useState("");
    const [expanded, setExpanded] = React.useState(false);
    const value = valueProp ?? query;
    const open = openProp ?? expanded;
    const listboxId = `combobox-listbox-${useId()}`;
    const listboxRef = React.useRef<HTMLDivElement>(null);
    usePopoverState(listboxRef, open);

    const inputRef = React.useRef<HTMLInputElement>(null);
    const [selected, setSelectedState] = useFollowedProp(selectedProp, selectedProp);

    // Keep the selection submitted with the form separate from the typed text.
    function change(next: string) {
        if (valueProp === undefined) setQuery(next);
        onChange?.(next);
    }
    function setOpen(next: boolean) {
        if (openProp === undefined) setExpanded(next);
        onOpenChange?.(next);
    }
    function setSelected(next: string) {
        setSelectedState(next);
        onSelectedChange?.(next);
    }
    const latest = React.useRef({ open, change, setOpen, setSelected, onSelect });
    React.useLayoutEffect(() => {
        latest.current = { open, change, setOpen, setSelected, onSelect };
    });

    const initial = React.useRef({ value, selected: selectedProp });
    const takeReset = useFormReset(inputRef, () => {
        setSelected(initial.current.selected);
        change(initial.current.value);
        if (open) setOpen(false);
    });

    // Typing opens the list, but combobox-keys.ts asks from its own input listener, which runs before React's onChange.
    // Applied there, the open state would render with the old text, and React would put the old text back into the field
    // and lose the keystroke (tasks.md P96-T53). So while an input event is being dispatched the opening waits for
    // onChange, which applies it with the new text in one render; a timer applies it if onChange never comes.
    const typing = React.useRef(false);
    const pendingOpen = React.useRef(false);
    const pendingTimer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const applyPendingOpen = () => {
        clearTimeout(pendingTimer.current);
        typing.current = false;
        if (!pendingOpen.current) return;
        pendingOpen.current = false;
        if (!latest.current.open) latest.current.setOpen(true);
    };
    React.useLayoutEffect(() => {
        const input = inputRef.current!;
        // Added before combobox-keys' listener, so it runs first.
        const onInput = () => {
            takeReset();
            typing.current = true;
            clearTimeout(pendingTimer.current);
            pendingTimer.current = setTimeout(applyPendingOpen, 0);
        };
        input.addEventListener("input", onInput);
        const detach = attachCombobox(input, listboxRef.current!, {
            flushReset: takeReset.flush,
            open: () => latest.current.open,
            setOpen: (next) => {
                if (next && typing.current) pendingOpen.current = true;
                else {
                    if (!next) pendingOpen.current = false;
                    latest.current.setOpen(next);
                }
            },
            choose: (chosen) => {
                takeReset();
                latest.current.setSelected(chosen);
                latest.current.change(chosen);
                latest.current.onSelect?.(chosen);
            },
        });
        return () => {
            clearTimeout(pendingTimer.current);
            input.removeEventListener("input", onInput);
            detach();
        };
    }, [takeReset]);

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
        if (!open || !words) {
            setStatus("");
            return;
        }
        const timer = setTimeout(() => setStatus(words), statusDelay);
        return () => clearTimeout(timer);
    }, [words, open, value, statusDelay]);

    // A replaced or hidden result must not leave a dangling accessible reference.
    React.useLayoutEffect(() => {
        const input = inputRef.current!;
        const list = listboxRef.current!;
        const id = input.getAttribute("aria-activedescendant");
        if (!id) return;
        const active = list.querySelector<HTMLElement>('[role="option"][data-active]');
        if (!open || active?.id !== id || !availableOption(list, active)) {
            setActiveOption(input, list, null);
        }
    });

    return (
        <div
            className={`combobox ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            <input
                ref={inputRef}
                form={form}
                type="text"
                role="combobox"
                id={inputId}
                {...aria.control}
                aria-expanded={open}
                aria-controls={listboxId}
                aria-autocomplete="list"
                value={value}
                onChange={(e) => {
                    takeReset();
                    if (selected !== "") setSelected("");
                    change(e.currentTarget.value);
                    applyPendingOpen();
                }}
            />
            {name ? (
                <input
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
                {...aria.name}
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
