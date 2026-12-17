"use client";

// A controlled tag input (tasks.md P96-T16, ported from the SvelteKit reference in P96-T42). The TagEditor
// composition: TagGroup + Tag + Button + InlineEditForm + TextInput + TagInputDiv.
//
// This page owns the rules: a tag is at most 24 characters, and two tags may not differ only by case. A refused
// addition keeps the draft; a refused rename keeps the new name until Cancel; removing a tag by keyboard moves focus to
// the next Remove button. A long tag in use wraps inside its button through the themes' own overflow-wrap.
// e2e/tag-editor.spec.ts checks it.

import { useState } from "react";
import BackLink from "@lily/BackLink";
import TagEditor from "@/lib/compositions/TagEditor";

const MAX = 24;
const inUse = [
    "Cardiology",
    "Community pharmacy",
    "Digital front door",
    "Pneumonoultramicroscopicsilicovolcanoconiosis screening",
    "Maternity",
];

const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();

export default function TagEditorPage() {
    const [tags, setTags] = useState<string[]>(["Cardiology", "Maternity", "Pharmacy"]);
    const [draft, setDraft] = useState("");
    const [addError, setAddError] = useState<string | undefined>();
    const [renameError, setRenameError] = useState<string | undefined>();
    const [said, setSaid] = useState("");

    function problem(tag: string, except = -1): string | undefined {
        if (tag === "") return "Enter a tag";
        if (tag.length > MAX) return `A tag must be ${MAX} characters or fewer`;
        if (tags.some((t, i) => i !== except && same(t, tag))) return `${tag} is already a tag`;
        return undefined;
    }

    function add(tag: string) {
        const error = problem(tag);
        setAddError(error);
        if (error) return false;
        setTags([...tags, tag]);
        setSaid(`Added ${tag}.`);
        return true;
    }

    function rename(index: number, name: string) {
        const error = problem(name, index);
        setRenameError(error);
        if (error) return false;
        const old = tags[index];
        setTags(tags.map((t, i) => (i === index ? name : t)));
        setSaid(`Renamed ${old} to ${name}.`);
        return true;
    }

    function remove(index: number) {
        const tag = tags[index];
        setTags(tags.filter((_, i) => i !== index));
        setRenameError(undefined);
        setSaid(`Removed ${tag}.`);
    }

    // Existing tags not yet chosen, that contain the draft so far.
    const offered = inUse.filter(
        (tag) =>
            !tags.some((t) => same(t, tag)) &&
            tag.toLocaleLowerCase().includes(draft.trim().toLocaleLowerCase()),
    );

    return (
        <main className="page-wrapper">
            <BackLink href="/">Back to examples</BackLink>
            <h1>A controlled tag input</h1>
            <p>
                Type a tag and press Enter, or choose one already in use. A tag that is refused
                stays in the field for you to correct. Tags are at most {MAX} characters, and two
                tags may not differ only by case.
            </p>
            <TagEditor
                tags={tags}
                draft={draft}
                onDraftChange={setDraft}
                label="Tags"
                tagsLabel="Current tags"
                fieldLabel="Add a tag"
                suggestions={offered}
                suggestionsLabel="Tags in use"
                addError={addError}
                renameError={renameError}
                onAdd={add}
                onRename={rename}
                onRemove={remove}
                onCancelRename={() => setRenameError(undefined)}
                removeLabel={(tag) => `Remove ${tag}`}
                renameLabel={(tag) => `Rename ${tag}`}
                renameFieldLabel={(tag) => `New name for ${tag}`}
                saveLabel="Save"
                cancelLabel="Cancel"
                suggestionLabel={(tag) => `Add ${tag}`}
                status={said}
            />
        </main>
    );
}
