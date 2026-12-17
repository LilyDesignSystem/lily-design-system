"use client";

// InlineCreateForm: a composition, not a catalog component (tasks.md P96-T16, ported from the SvelteKit examples in
// P96-T42). Button + InlineEditForm (closeOnSubmit={false}) + TextInput + Dialog.
//
// - The opener button shows the form; Escape or Cancel closes it and focus goes back to the opener.
// - The title is the caller's draft (`title`): the caller validates it in onAdd, shows its own error, and clears it
//   when the addition succeeded, which starts a fresh draft in the same field with focus kept there.
// - "More details" opens the caller's full editor in a modal Dialog with the title so far. Cancelling the editor
//   returns focus to the inline field with the title as it was; an addition from the editor (its done callback)
//   closes the editor and returns focus to the field for a fresh draft.
// - Every word is the caller's.
//
// React difference from the Svelte reference: the React Dialog has no returnFocus, and returns focus to the element
// that opened it ("More details"); the field takes focus after that, on the next frame.

import { useId, useState, type ReactNode } from "react";
import Button from "@lily/Button";
import Dialog from "@lily/Dialog";
import InlineEditForm from "@lily/InlineEditForm";
import TextInput from "@lily/TextInput";

const later = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

export default function InlineCreateForm({
    title,
    onTitleChange,
    openLabel,
    formLabel,
    fieldLabel,
    addLabel,
    moreLabel,
    cancelLabel,
    editorLabel,
    error,
    onAdd,
    onCancel,
    editor,
}: {
    /** The draft title: the caller clears it when an addition succeeds. */
    title: string;
    onTitleChange: (title: string) => void;
    /** The opener button's text, such as "Add an item". */
    openLabel: string;
    /** The form's accessible name. */
    formLabel: string;
    /** The title field's visible label. */
    fieldLabel: string;
    /** The submit button's text. */
    addLabel: string;
    /** The secondary action that opens the full editor, such as "Add more details". */
    moreLabel: string;
    /** The cancel button's text. */
    cancelLabel: string;
    /** The full editor dialog's accessible name. */
    editorLabel: string;
    /** The caller's error for the title, shown and linked to the field while set. */
    error?: string;
    /** Called on submit with the draft; the caller validates, adds, and clears `title` on success. */
    onAdd: (title: string) => void;
    /** Called when the inline form is cancelled. */
    onCancel?: () => void;
    /**
     * The caller's full editor: the draft title so far, and done(added), which closes it. done(false) is a cancel and
     * keeps the draft; done(true) means the caller added the item (and cleared the title).
     */
    editor: (title: string, done: (added: boolean) => void) => ReactNode;
}) {
    const uid = useId();
    const fieldId = `inline-create-field-${uid}`;
    const errorId = `inline-create-error-${uid}`;
    const openerId = `inline-create-opener-${uid}`;
    const [editing, setEditing] = useState(false);
    const [editorOpen, setEditorOpen] = useState(false);

    const focus = (id: string) => later(() => document.getElementById(id)?.focus());

    function start() {
        setEditing(true);
        focus(fieldId);
    }

    function cancel() {
        setEditing(false);
        onCancel?.();
        focus(openerId);
    }

    function submit() {
        onAdd(title);
        // A fresh draft, or the rejected one with its error: either way the person carries on in the field.
        focus(fieldId);
    }

    // The field takes focus, not "More details", whether the editor was cancelled or added.
    function closeEditor() {
        setEditorOpen(false);
        focus(fieldId);
    }

    return (
        <div className="inline-create-form">
            {!editing && (
                <Button
                    type="button"
                    id={openerId}
                    onClick={start}
                >
                    {openLabel}
                </Button>
            )}
            <InlineEditForm
                label={formLabel}
                editing={editing}
                onChange={setEditing}
                closeOnSubmit={false}
                onSubmit={submit}
                onCancel={cancel}
            >
                <label htmlFor={fieldId}>{fieldLabel}</label>
                {error && (
                    <p
                        id={errorId}
                        className="inline-create-form-error"
                    >
                        {error}
                    </p>
                )}
                <TextInput
                    id={fieldId}
                    value={title}
                    onChange={onTitleChange}
                    autoComplete="off"
                    aria-invalid={error ? "true" : undefined}
                    aria-describedby={error ? errorId : undefined}
                />
                <Button type="submit">{addLabel}</Button>
                <Button
                    type="button"
                    onClick={() => setEditorOpen(true)}
                >
                    {moreLabel}
                </Button>
                <Button
                    type="button"
                    onClick={cancel}
                >
                    {cancelLabel}
                </Button>
            </InlineEditForm>
            {/* Mounted open, so it is modal at once: the React Dialog copies a changed open prop into its own state an
                effect later, and an Escape pressed in between would reach the inline form behind it. */}
            {editorOpen && (
                <Dialog
                    open
                    label={editorLabel}
                    onChange={(open: boolean) => (open ? setEditorOpen(true) : closeEditor())}
                >
                    {editor(title, closeEditor)}
                </Dialog>
            )}
        </div>
    );
}
