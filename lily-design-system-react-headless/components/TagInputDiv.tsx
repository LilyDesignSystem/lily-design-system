// TagInputDiv component
//
// A group holding the consumer's tags and a text field that adds to them. When
// the user types a value and presses Enter, the component calls the onAdd
// callback with the trimmed text and clears the field. The tags are the
// consumer's: it keeps the collection and renders it as children, with its own
// remove buttons.
//
// Props:
//   className — string, optional. CSS class name.
//   label — accessible name for the group and field. Alternatively use aria-labelledby or aria-label.
//   value — string, default "". Current input text; bindable with value + onChange.
//   onAdd — (value: string) => void | boolean, optional. Callback fired when Enter is pressed with non-empty trimmed value.
//     Return false to reject it: the field keeps the text, so the person can correct it.
//   disabled — boolean, default false. Whether the field is disabled.
//   placeholder, name, required — set on the field.
//   inputAttributes — React.InputHTMLAttributes, optional. More attributes for the field (id, autoComplete, maxLength,
//     aria-describedby, inputMode); its value, onChange and onKeyDown stay the component's (tasks.md P96-T53).
//   children — ReactNode, optional. The tags so far.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <TagInputDiv label="Add tag" value={value} onChange={setValue} onAdd={(tag) => setTags((prev) => [...prev, tag])} />
//
// Examples:
//
//   <TagInputDiv label="Add skill" value={value} onChange={setValue} onAdd={(skill) => setSkills((prev) => [...prev, skill])} />
//
// Keyboard:
//   - Enter: when the field has a non-empty trimmed value, calls onAdd and clears the field (unless onAdd returns false).
//     With no text it stays a normal Enter, which submits a surrounding form. Enter during
//     an IME composition confirms the composition, so it adds nothing.
//
// Accessibility:
//   - role="group" with aria-label={label} names the tags and the field together
//   - aria-label={label} names the text field
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses controlled for two-way binding on value
//   - Enter handler calls preventDefault to avoid form submission
//
// References:
//   - WAI-ARIA textbox role: https://www.w3.org/TR/wai-aria-1.2/#textbox

import React, { useLayoutEffect, useRef } from "react";
import { warnMissingName } from "./dev-warning";
import { isTagEnter, offerTags, tagsIn } from "./tag-entry";

export interface TagInputDivProps {
    className?: string;
    /** Accessible label. */
    label?: string;
    /** Current input value. Bindable. */
    value?: string;
    /**
     * Callback when a tag is submitted. Return `false` to reject it (a duplicate, too long, not allowed): the field then
     * keeps the text instead of clearing, so the draft survives the rejection (tasks.md P96-T16). With `parse`, Enter or a
     * paste of several tags leaves only the rejected ones in the field, each followed by the separator that followed it in
     * the text, so a retry never adds an accepted tag twice (tasks.md P96-T64).
     */
    onAdd?: (value: string) => void | boolean;
    /** Whether disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onChange?: (value: string) => void;
    /** The field's placeholder. */
    placeholder?: string;
    /** The field's name. */
    name?: string;
    /** Whether the field is required. */
    required?: boolean;
    /**
     * More attributes for the inner `<input>` (id, autoComplete, maxLength, aria-describedby, inputMode). Its value,
     * onChange, onKeyDown and onPaste stay the component's (tasks.md P96-T53, as Svelte's inputAttributes).
     */
    inputAttributes?: React.InputHTMLAttributes<HTMLInputElement>;
    /**
     * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste that
     * splits into more than one adds them all instead of inserting the text; a paste of one stays a paste (tasks.md P85-T9).
     */
    parse?: (text: string) => string[];
    /** The tags so far. */
    children?: React.ReactNode;
    [key: string]: unknown;
}

export default function TagInputDiv({
    className = "",
    label,
    value = "",
    onAdd,
    disabled = false,
    onChange,
    placeholder,
    name,
    required = false,
    inputAttributes,
    parse,
    children,
    ...restProps
}: TagInputDivProps) {
    warnMissingName("TagInputDiv", label, restProps["aria-label"], restProps["aria-labelledby"]);
    const field = useRef<HTMLInputElement>(null);
    const caret = useRef<{ value: string; position: number } | null>(null);

    function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        if (!isTagEnter(event.nativeEvent, input)) return;
        const draft = input.value;
        const tags = tagsIn(value, parse);
        if (tags.length === 0) return;
        event.preventDefault();
        const rest = offerTags(value, tags, onAdd);
        if (input.value === draft && rest !== value) onChange?.(rest);
    }

    function handlePaste(event: React.ClipboardEvent<HTMLInputElement>) {
        const input = event.currentTarget;
        if (!parse || event.defaultPrevented || input.readOnly || input.matches(":disabled"))
            return;
        const text = event.clipboardData?.getData("text/plain");
        if (!text) return;
        const tags = tagsIn(text, parse);
        if (tags.length < 2) return;
        event.preventDefault();
        const draft = input.value;
        const start = input.selectionStart!;
        const end = input.selectionEnd!;
        const rest = offerTags(text, tags, onAdd);
        if (
            !rest ||
            !onChange ||
            input.value !== draft ||
            input.readOnly ||
            input.matches(":disabled")
        )
            return;
        const next = value.slice(0, start) + rest + value.slice(end);
        const position = start + rest.length;
        // Replacing a selection with identical text won't trigger a React update.
        if (next === value) {
            input.setSelectionRange(position, position);
            return;
        }
        caret.current = { value: next, position };
        onChange(next);
    }

    // React puts the caret at the end of a value set from outside; put it after the refused text once that is in the field.
    useLayoutEffect(() => {
        const pending = caret.current;
        caret.current = null;
        if (pending?.value === value) {
            field.current?.setSelectionRange(pending.position, pending.position);
        }
    }, [value]);

    return (
        <div
            className={`tag-input-div ${className}`}
            role="group"
            aria-label={label || undefined}
            {...restProps}
        >
            {children}
            <input
                ref={field}
                aria-labelledby={
                    label ? undefined : (restProps["aria-labelledby"] as string | undefined)
                }
                aria-label={label || (restProps["aria-label"] as string | undefined)}
                placeholder={placeholder}
                name={name}
                required={required}
                {...inputAttributes}
                className={["tag-input-div-field", inputAttributes?.className]
                    .filter(Boolean)
                    .join(" ")}
                type="text"
                disabled={disabled || inputAttributes?.disabled}
                value={value}
                onChange={(e) => onChange?.(e.target.value)}
                onKeyDown={handleKeyDown}
                onPaste={handlePaste}
            />
        </div>
    );
}
