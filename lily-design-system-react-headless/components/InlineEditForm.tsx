// InlineEditForm component
//
// An inline edit form that wraps inline editing functionality in a <form> element,
// providing submit and cancel semantics with keyboard support. The form is only
// rendered when the editing prop is true. Useful for editing records in place,
// such as updating profiles, renaming items, or modifying settings.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the form.
//   editing — boolean, default false. Whether the form is in edit mode; bindable.
//   onSubmit — (event: React.FormEvent) => void, default undefined. Callback when the form is submitted.
//   onCancel — () => void, default undefined. Callback when editing is cancelled.
//   closeOnSubmit — boolean, default true. With false, a submit does not call onChange(false): the form stays open
//     for a fresh draft, or keeps a value the caller rejected (tasks.md P96-T16).
//   children — ReactNode, required. Form content (inputs, buttons, etc.).
//   ...restProps — additional HTML attributes spread onto the <form> element.
//
// Syntax:
//   <InlineEditForm label="Edit profile" editing={editing} onChange={setEditing} onSubmit={save}>
//     <input name="name" />
//     <button type="submit">Save</button>
//   </InlineEditForm>
//
// Examples:
//
//   <InlineEditForm label="Edit profile" editing={editing} onChange={setEditing} onSubmit={save}>
//     <input name="name" value={name} />
//     <button type="submit">Save</button>
//   </InlineEditForm>
//
//
//   <InlineEditForm label="Rename item" editing={editing} onChange={setEditing} onSubmit={rename} onCancel={revert}>
//     <input name="title" value={title} />
//     <button type="submit">OK</button>
//     <button type="button" onClick={() => setEditing(false)}>Cancel</button>
//   </InlineEditForm>
//
// Keyboard:
//   - Enter: submits the form (native behavior), exits edit mode, calls onSubmit
//   - Escape: cancels editing, exits edit mode, calls onCancel
//
// Accessibility:
//   - aria-label provides the accessible name for the form
//   - tabindex="-1" allows programmatic focus management
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//   - All button and input labels come from consumer-provided children
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Form is removed from DOM when editing is false
//   - Uses controlled on editing for two-way state binding
//   - Calls event.preventDefault() on submit for consumer-controlled save logic
//
// References:
//   - WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/

import React from "react";
import { warnMissingName } from "./dev-warning";

export interface InlineEditFormProps {
    className?: string;
    /** Accessible name for the form. */
    label: string;
    /** Whether the form is in edit mode. Bindable. */
    editing?: boolean;
    /** Called when form is submitted. */
    onSubmit?: (event: React.FormEvent<HTMLFormElement>) => void;
    /** Called when editing is cancelled. */
    onCancel?: () => void;
    /**
     * Whether a submit leaves edit mode (default). With false the form stays open and `editing` is the caller's to
     * change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed
     * (tasks.md P96-T16).
     */
    closeOnSubmit?: boolean;
    /** Form content. */
    children?: React.ReactNode;
    /** Callback when editing changes. */
    onChange?: (value: boolean) => void;
    onKeyDown?: React.KeyboardEventHandler<HTMLFormElement>;
    [key: string]: unknown;
}

export default function InlineEditForm({
    className = "",
    label,
    editing = false,
    onSubmit = undefined,
    onCancel = undefined,
    closeOnSubmit = true,
    onChange,
    children,
    ...restProps
}: InlineEditFormProps) {
    warnMissingName("InlineEditForm", label, restProps["aria-label"], restProps["aria-labelledby"]);
    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        if (event.defaultPrevented) return;
        event.preventDefault();
        if (closeOnSubmit) onChange?.(false);
        onSubmit?.(event);
    }

    function handleKeydown(event: React.KeyboardEvent<HTMLFormElement>) {
        restProps.onKeyDown?.(event);
        if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
        if (event.key === "Escape" && !event.defaultPrevented) {
            event.preventDefault();
            onChange?.(false);
            onCancel?.();
        }
    }

    return (
        <>
            {editing && (
                <form
                    className={`inline-edit-form ${className}`}
                    aria-label={label}
                    tabIndex={-1}
                    onSubmit={handleSubmit}
                    {...restProps}
                    onKeyDown={handleKeydown}
                >
                    {children}
                </form>
            )}
        </>
    );
}
