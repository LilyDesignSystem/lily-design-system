// MentionsInput component
//
// A text input with at-mention autocomplete suggestions. The component is a
// `<div>` wrapping an `<input role="combobox">` and a suggestions panel that
// the consumer fills (typically with a Listbox of matching mentions).
//
// Props:
//   className    — string, optional. CSS class name.
//   label        — string, REQUIRED. aria-label for the input.
//   value        — string, default "". Input value.
//   triggerChar  — string, default "@". Character that opens the suggestions panel.
//   expanded     — boolean, default false. Whether the suggestions panel is open.
//   placeholder  — string, optional.
//   disabled     — boolean, default false.
//   onInput      — (event: React.FormEvent<HTMLInputElement>) => void, optional.
//   children     — ReactNode, required. Suggestions panel content.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <MentionsInput label="Comment" value={text} expanded={open} onInput={handle}>
//     <Listbox>…</Listbox>
//   </MentionsInput>
//
// Accessibility:
//   - The inner input has role="combobox", aria-haspopup="listbox",
//     aria-expanded, aria-autocomplete="list", aria-controls (the panel's id).
//
// Internationalization:
//   - All user-facing strings (label, placeholder) are consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label is non-optional
//
// References:
//   - Ant Design Mentions: https://ant.design/components/mentions

import React, { useId } from "react";
import { attachMentions } from "./widget-keys";
import { usePopoverState } from "./Popover";

export interface MentionsInputProps {
    className?: string;
    /** aria-label for the input (required) */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Input value */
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
    value = "",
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
    const panelRef = React.useRef<HTMLDivElement>(null);
    usePopoverState(panelRef, expanded);
    const suggestionsId = `${useId()}-suggestions`;
    const rootRef = React.useRef<HTMLDivElement>(null);
    const latest = React.useRef({ onExpandedChange, onQuery, onSelect });
    latest.current = { onExpandedChange, onQuery, onSelect };
    React.useEffect(
        () =>
            attachMentions(rootRef.current!, {
                onOpen: (open) => latest.current.onExpandedChange?.(open),
                onQuery: (query) => latest.current.onQuery?.(query),
                onSelect: (mention) => latest.current.onSelect?.(mention),
            }),
        [],
    );

    return (
        <div
            ref={rootRef}
            className={`mentions-input ${className}`}
            data-trigger-char={triggerChar}
            {...restProps}
        >
            <input
                className="mentions-input-control"
                type="text"
                role="combobox"
                id={inputId}
                aria-labelledby={labelledBy}
                aria-label={label || undefined}
                aria-haspopup="listbox"
                aria-controls={suggestionsId}
                aria-expanded={expanded}
                aria-autocomplete="list"
                value={value}
                placeholder={placeholder}
                disabled={disabled}
                onInput={onInput}
                onChange={() => {}}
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
