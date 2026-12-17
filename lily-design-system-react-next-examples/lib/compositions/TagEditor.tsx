"use client";

// TagEditor: a composition, not a catalog component (tasks.md P96-T16, ported from the SvelteKit examples in P96-T42).
// TagGroup + Tag + Button + InlineEditForm + TextInput + TagInputDiv.
//
// - Controlled: the committed tags are the caller's (`tags`), apart from the draft (`draft`). Every change is a
//   request (add, rename, remove) that the caller accepts or refuses with its own words; the caller decides which
//   separators, duplicates, lengths and translations are valid.
// - A refused addition keeps the draft as typed (TagInputDiv's onAdd returns false) and links the caller's error.
// - Rename opens an inline form on the tag. A refused rename keeps the new name and the error, with focus in the
//   field; Cancel (or Escape) puts the old name back and returns focus to that tag's Rename button.
// - Removing a tag moves focus to the next tag's Remove button, else the previous one, else the draft field, so a
//   keyboard user can remove one tag after another.
// - Existing tags the caller offers are buttons under the field; a long one wraps (the caller's CSS).
//
// React difference from the Svelte reference: the React TagInputDiv has no inputAttributes, so its field's id,
// aria-invalid and aria-describedby are set on the field after each render.

import { useEffect, useId, useRef, useState } from "react";
import Button from "@lily/Button";
import InlineEditForm from "@lily/InlineEditForm";
import Tag from "@lily/Tag";
import TagGroup from "@lily/TagGroup";
import TagInputDiv from "@lily/TagInputDiv";
import TextInput from "@lily/TextInput";

const later = (fn: () => void) => requestAnimationFrame(() => requestAnimationFrame(fn));

export default function TagEditor({
    tags,
    draft,
    onDraftChange,
    label,
    tagsLabel,
    fieldLabel,
    suggestions = [],
    suggestionsLabel,
    addError,
    renameError,
    onAdd,
    onRename,
    onRemove,
    onCancelRename,
    removeLabel,
    renameLabel,
    renameFieldLabel,
    saveLabel,
    cancelLabel,
    suggestionLabel,
    status,
}: {
    /** The committed tags, the caller's. */
    tags: string[];
    /** The text being typed. */
    draft: string;
    onDraftChange: (draft: string) => void;
    /** Names the whole editor. */
    label: string;
    /** Names the committed tags. */
    tagsLabel: string;
    /** The draft field's visible label. */
    fieldLabel: string;
    /** Existing tags the caller offers for the draft so far. */
    suggestions?: string[];
    /** Names the offered tags. */
    suggestionsLabel?: string;
    /** The caller's error for the draft, shown and linked while set. */
    addError?: string;
    /** The caller's error for the rename in progress. */
    renameError?: string;
    /** A request to add a tag: return false to refuse it, which keeps the draft. */
    onAdd: (tag: string) => boolean;
    /** A request to rename the tag at an index: return false to refuse it, which keeps the rename open. */
    onRename: (index: number, name: string) => boolean;
    /** A request to remove the tag at an index. */
    onRemove: (index: number) => void;
    /** A rename was cancelled: the old name stays, and the caller can drop its rename error. */
    onCancelRename?: () => void;
    /** Each Remove button's name, such as "Remove Cardiology". */
    removeLabel: (tag: string) => string;
    /** Each Rename button's name. */
    renameLabel: (tag: string) => string;
    /** The rename field's label. */
    renameFieldLabel: (tag: string) => string;
    saveLabel: string;
    cancelLabel: string;
    /** Each offered tag's button name, such as "Add Cardiology". */
    suggestionLabel?: (tag: string) => string;
    /** The caller's words for what just happened, in a polite status line. */
    status?: string;
}) {
    const uid = useId();
    const fieldId = `tag-editor-field-${uid}`;
    const fieldLabelId = `tag-editor-field-label-${uid}`;
    const addErrorId = `tag-editor-add-error-${uid}`;
    const renameErrorId = `tag-editor-rename-error-${uid}`;
    const renameFieldId = `tag-editor-rename-field-${uid}`;
    const root = useRef<HTMLDivElement>(null);
    const [renaming, setRenaming] = useState<number | null>(null);
    const [renameText, setRenameText] = useState("");

    // The draft field's id and error link, which the React TagInputDiv does not take as props.
    useEffect(() => {
        const input = root.current?.querySelector<HTMLInputElement>(".tag-input-div-field");
        if (!input) return;
        input.id = fieldId;
        input.autocomplete = "off";
        if (addError) {
            input.setAttribute("aria-invalid", "true");
            input.setAttribute("aria-describedby", addErrorId);
        } else {
            input.removeAttribute("aria-invalid");
            input.removeAttribute("aria-describedby");
        }
    });

    const field = () => document.getElementById(fieldId);

    function focusControl(control: "rename" | "remove", index: number) {
        later(() => {
            const controls =
                root.current?.querySelectorAll<HTMLElement>(`[data-tag-control="${control}"]`) ??
                [];
            const target = controls[Math.min(index, controls.length - 1)];
            (target ?? field())?.focus();
        });
    }

    function startRename(index: number) {
        setRenaming(index);
        setRenameText(tags[index] ?? "");
        later(() => {
            const input = document.getElementById(renameFieldId) as HTMLInputElement | null;
            input?.focus();
            input?.select();
        });
    }

    function saveRename() {
        if (renaming === null) return;
        const index = renaming;
        if (!onRename(index, renameText.trim())) {
            later(() => document.getElementById(renameFieldId)?.focus());
            return;
        }
        setRenaming(null);
        focusControl("rename", index);
    }

    function cancelRename() {
        if (renaming === null) return;
        const index = renaming;
        setRenaming(null);
        onCancelRename?.();
        focusControl("rename", index);
    }

    function remove(index: number) {
        onRemove(index);
        focusControl("remove", index);
    }

    function choose(tag: string) {
        if (onAdd(tag)) onDraftChange("");
        later(() => field()?.focus());
    }

    return (
        <div
            ref={root}
            className="tag-editor"
            role="group"
            aria-label={label}
        >
            {tags.length > 0 && (
                <TagGroup label={tagsLabel}>
                    <ul className="tag-editor-tags">
                        {tags.map((tag, index) => (
                            <li
                                key={tag}
                                className="tag-editor-tag"
                            >
                                {renaming === index ? (
                                    <InlineEditForm
                                        label={renameFieldLabel(tag)}
                                        editing
                                        closeOnSubmit={false}
                                        onSubmit={saveRename}
                                        onCancel={cancelRename}
                                    >
                                        <label htmlFor={renameFieldId}>
                                            {renameFieldLabel(tag)}
                                        </label>
                                        {renameError && (
                                            <p
                                                id={renameErrorId}
                                                className="tag-editor-error"
                                            >
                                                {renameError}
                                            </p>
                                        )}
                                        <TextInput
                                            id={renameFieldId}
                                            value={renameText}
                                            onChange={setRenameText}
                                            autoComplete="off"
                                            aria-invalid={renameError ? "true" : undefined}
                                            aria-describedby={
                                                renameError ? renameErrorId : undefined
                                            }
                                        />
                                        <Button type="submit">{saveLabel}</Button>
                                        <Button
                                            type="button"
                                            onClick={cancelRename}
                                        >
                                            {cancelLabel}
                                        </Button>
                                    </InlineEditForm>
                                ) : (
                                    <>
                                        <Tag label="">{tag}</Tag>{" "}
                                        <Button
                                            type="button"
                                            data-tag-control="rename"
                                            onClick={() => startRename(index)}
                                        >
                                            {renameLabel(tag)}
                                        </Button>{" "}
                                        <Button
                                            type="button"
                                            data-tag-control="remove"
                                            onClick={() => remove(index)}
                                        >
                                            {removeLabel(tag)}
                                        </Button>
                                    </>
                                )}
                            </li>
                        ))}
                    </ul>
                </TagGroup>
            )}
            <label
                id={fieldLabelId}
                htmlFor={fieldId}
            >
                {fieldLabel}
            </label>
            {addError && (
                <p
                    id={addErrorId}
                    className="tag-editor-error"
                >
                    {addError}
                </p>
            )}
            <TagInputDiv
                label={fieldLabel}
                value={draft}
                onChange={onDraftChange}
                onAdd={(tag: string) => onAdd(tag)}
            />
            {suggestions.length > 0 && (
                <ul
                    className="tag-editor-suggestions"
                    aria-label={suggestionsLabel}
                >
                    {suggestions.map((suggestion) => (
                        <li key={suggestion}>
                            <Button
                                type="button"
                                onClick={() => choose(suggestion)}
                            >
                                {suggestionLabel ? suggestionLabel(suggestion) : suggestion}
                            </Button>
                        </li>
                    ))}
                </ul>
            )}
            {status !== undefined && (
                <p
                    className="tag-editor-status"
                    role="status"
                >
                    {status}
                </p>
            )}
        </div>
    );
}
