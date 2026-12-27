import React, { useId } from "react";
import { compositeAria } from "./composite-aria";
import { attachMentions } from "./widget-keys";
import { usePopoverState } from "./Popover";

export interface MentionsInputProps {
    className?: string;
    /** Name the input here or associate a visible label with inputId or labelledBy. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Form field name, on the inner control, so a form submits what was typed. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Omit for native editing, or update this value in onInput. */
    value?: string;
    /** Character that opens the suggestions panel */
    triggerChar?: string;
    /** Whether the suggestions panel is open */
    expanded?: boolean;
    /** Called when the list opens or closes. */
    onExpandedChange?: (open: boolean) => void;
    /** Called with the text after the trigger character. */
    onQuery?: (query: string) => void;
    /** Called with the mention written. */
    onSelect?: (value: string) => void;
    /** Placeholder text */
    placeholder?: string;
    /** Whether the input is disabled */
    disabled?: boolean;
    /** Input event handler */
    onInput?: (event: React.FormEvent<HTMLInputElement>) => void;
    /** Suggestions panel content (typically a Listbox) */
    children: React.ReactNode;
    [key: string]: unknown;
}

export default function MentionsInput({
    className = "",
    label,
    inputId,
    labelledBy,
    name,
    form,
    value,
    triggerChar = "@",
    expanded = false,
    onExpandedChange = undefined,
    onQuery = undefined,
    onSelect = undefined,
    placeholder = undefined,
    disabled = false,
    onInput = undefined,
    children,
    ...restProps
}: MentionsInputProps) {
    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    const panelRef = React.useRef<HTMLDivElement>(null);
    const open = expanded && !disabled;
    usePopoverState(panelRef, open);
    const suggestionsId = `${useId()}-suggestions`;
    const rootRef = React.useRef<HTMLDivElement>(null);
    const latest = React.useRef({ onExpandedChange, onQuery, onSelect });
    latest.current = { onExpandedChange, onQuery, onSelect };
    // The keys module calls back from its own input listener, which runs before React's handlers. Applied there, React
    // would draw with the old value, write it back into the field and lose the keystroke (tasks.md P96-T77). So during an
    // input event the calls wait for onInput, which applies them with the new text; a timer does if it never comes.
    const held = React.useRef<(() => void)[] | null>(null);
    const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const release = () => {
        clearTimeout(timer.current);
        const calls = held.current;
        held.current = null;
        calls?.forEach((call) => call());
    };
    React.useLayoutEffect(() => {
        const input = rootRef.current!.querySelector("input")!;
        // Added before the keys module's listener, so it runs first.
        const hold = () => {
            held.current ??= [];
            clearTimeout(timer.current);
            timer.current = setTimeout(release, 0);
        };
        input.addEventListener("input", hold);
        const later = (call: () => void) => (held.current ? held.current.push(call) : call());
        const detach = attachMentions(rootRef.current!, {
            onOpen: (open) => later(() => latest.current.onExpandedChange?.(open)),
            onQuery: (query) => later(() => latest.current.onQuery?.(query)),
            onSelect: (mention) => latest.current.onSelect?.(mention),
        });
        return () => {
            detach();
            input.removeEventListener("input", hold);
            clearTimeout(timer.current);
            held.current = null;
        };
    }, []);

    return (
        <div
            ref={rootRef}
            className={`mentions-input ${className}`}
            data-trigger-char={triggerChar}
            {...restProps}
            {...aria.wrapper}
        >
            <input
                name={name}
                form={form}
                className="mentions-input-control"
                type="text"
                role="combobox"
                id={inputId}
                {...aria.control}
                aria-haspopup="listbox"
                aria-controls={suggestionsId}
                aria-expanded={open}
                aria-autocomplete="list"
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                onInput={(event) => {
                    onInput?.(event);
                    release();
                }}
                onChange={value === undefined ? undefined : () => {}}
            />
            <div
                className="mentions-input-suggestions"
                id={suggestionsId}
                ref={panelRef}
                popover="manual"
            >
                {children}
            </div>
        </div>
    );
}
