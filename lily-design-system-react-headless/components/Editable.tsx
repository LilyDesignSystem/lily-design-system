// Edit in a separate draft. The button and input trade focus when the user
// starts an edit, confirms it with Enter or cancels it with Escape.

import React, { useId, useLayoutEffect, useRef } from "react";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { useFollowedProp } from "./followed-prop";
import { warnMissingName } from "./dev-warning";

export interface EditableProps {
    className?: string;
    /** Current text value. Bindable. */
    value?: string;
    /** Accessible label for the editable control. */
    label?: string;
    /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
    inputId?: string;
    /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
    labelledBy?: string;
    /** Whether the component is in edit mode. Bindable. */
    editing?: boolean;
    /** Form field name. A form then submits what is shown: the draft while editing, else the value. */
    name?: string;
    /** The id of the form the control belongs to, when the component is outside it. */
    form?: string;
    /** Whether editing is disabled. */
    disabled?: boolean;
    /** Callback when value changes. */
    onValueChange?: (value: string) => void;
    /** Callback when editing changes. */
    onEditingChange?: (editing: boolean) => void;
    [key: string]: unknown;
}

export default function Editable({
    className = "",
    value,
    label,
    inputId,
    labelledBy,
    editing: editingProp,
    name,
    form,
    disabled = false,
    onValueChange,
    onEditingChange,
    ...restProps
}: EditableProps) {
    // The button's name starts with its own value; the visible label labelledBy points to is added to it.
    const buttonId = `editable-${useId()}`;
    warnMissingName(
        "Editable",
        label,
        inputId,
        labelledBy,
        restProps["aria-label"],
        restProps["aria-labelledby"],
    );
    const [internalEditing, setInternalEditing] = useFollowedProp(
        editingProp,
        editingProp ?? false,
    );
    const [internalValue, setInternalValue] = useFollowedProp(value, value ?? "");
    const editing = editingProp !== undefined && onEditingChange ? editingProp : internalEditing;
    const currentValue = value !== undefined && onValueChange ? value : internalValue;
    // Entering edit mode or receiving a new value starts a fresh draft. A
    // callback on its own can observe edits without controlling the field.
    const [draft, setDraft] = useFollowedProp(editing ? currentValue : undefined, currentValue);

    function setEditing(val: boolean) {
        setInternalEditing(val);
        onEditingChange?.(val);
    }

    function setValue(val: string) {
        setInternalValue(val);
        onValueChange?.(val);
    }

    // The element that had focus is removed by the switch, so focus follows the user to the element that replaces it.
    const inputRef = useRef<HTMLInputElement>(null);
    const hiddenRef = useRef<HTMLInputElement>(null);
    const initial = useRef(value ?? "");
    // A named control joins its form, so a reset restores what it started with, as a native field does.
    function restore() {
        if (initial.current !== currentValue) setValue(initial.current);
        setDraft(initial.current);
    }
    useFormReset(inputRef, () => (name ? restore() : setDraft(currentValue)));
    useFormReset(hiddenRef, restore);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const focusNext = useRef<"input" | "button" | null>(null);
    useLayoutEffect(() => {
        if (focusNext.current === "input") inputRef.current?.focus();
        else if (focusNext.current === "button") buttonRef.current?.focus();
        focusNext.current = null;
    }, [editing]);

    const aria = compositeAria(restProps, { label, inputId, labelledBy });
    // The button's name starts with its own value, so a label is added to it, not put in its place.
    const fieldLabel = aria.name["aria-label"];
    const fieldLabelledBy = aria.name["aria-labelledby"];

    function startEditing(event: React.MouseEvent<HTMLButtonElement>) {
        if (event.defaultPrevented || disabled || event.currentTarget.matches(":disabled")) return;
        focusNext.current = "input";
        setEditing(true);
    }

    function confirm() {
        setValue(draft);
        focusNext.current = "button";
        setEditing(false);
    }

    function cancel() {
        setDraft(currentValue);
        focusNext.current = "button";
        setEditing(false);
    }

    function handleKeyDown(event: React.KeyboardEvent) {
        if (
            disabled ||
            event.currentTarget.matches(":disabled") ||
            event.defaultPrevented ||
            event.nativeEvent.isComposing ||
            event.nativeEvent.keyCode === 229
        )
            return;
        if (event.key === "Enter") {
            event.preventDefault();
            confirm();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancel();
        }
    }

    return (
        <div
            className={`editable ${className}`}
            {...restProps}
            {...aria.wrapper}
        >
            {editing ? (
                <input
                    ref={inputRef}
                    className="editable-input"
                    type="text"
                    id={inputId}
                    {...aria.control}
                    name={name}
                    form={form}
                    value={draft}
                    disabled={disabled}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                />
            ) : (
                <>
                    <button
                        ref={buttonRef}
                        className="editable-button"
                        type="button"
                        id={currentValue || fieldLabelledBy ? buttonId : (inputId ?? buttonId)}
                        aria-labelledby={
                            fieldLabelledBy ? `${buttonId} ${fieldLabelledBy}` : undefined
                        }
                        aria-describedby={aria.control["aria-describedby"]}
                        aria-label={
                            fieldLabel
                                ? currentValue
                                    ? `${currentValue}, ${fieldLabel}`
                                    : fieldLabel
                                : undefined
                        }
                        disabled={disabled}
                        onClick={startEditing}
                    >
                        {currentValue}
                    </button>
                    {name ? (
                        <input
                            ref={hiddenRef}
                            type="hidden"
                            name={name}
                            form={form}
                            value={currentValue}
                            disabled={disabled}
                        />
                    ) : null}
                </>
            )}
        </div>
    );
}
