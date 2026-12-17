<script lang="ts">
    // TagEditor: a composition, not a catalog component (tasks.md P96-T16, from the Roadmaps tracker's "Reading and
    // editing records", the tags field). TagGroup + Tag + Button + InlineEditForm + TextInput + TagInputDiv.
    //
    // - Controlled: the committed tags are the caller's (`tags`), apart from the draft (`draft`, bindable). Every
    //   change is a request (add, rename, remove) that the caller accepts or refuses with its own words; the caller
    //   decides which separators, duplicates, lengths and translations are valid.
    // - A refused addition keeps the draft as typed (TagInputDiv's onadd returns false) and links the caller's error.
    // - Rename opens an inline form on the tag. A refused rename keeps the new name and the error, with focus in the
    //   field; Cancel (or Escape) puts the old name back and returns focus to that tag's Rename button.
    // - Removing a tag moves focus to the next tag's Remove button, else the previous one, else the draft field, so a
    //   keyboard user can remove one tag after another.
    // - Existing tags the caller offers are buttons under the field; a long one wraps (the caller's CSS).
    import Button from "#lib/components/Button/Button.svelte";
    import InlineEditForm from "#lib/components/InlineEditForm/InlineEditForm.svelte";
    import Tag from "#lib/components/Tag/Tag.svelte";
    import TagGroup from "#lib/components/TagGroup/TagGroup.svelte";
    import TagInputDiv from "#lib/components/TagInputDiv/TagInputDiv.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import { tick } from "svelte";

    let {
        tags,
        draft = $bindable(""),
        label,
        tagsLabel,
        fieldLabel,
        suggestions = [],
        suggestionsLabel = undefined,
        addError = undefined,
        renameError = undefined,
        onadd,
        onrename,
        onremove,
        oncancelrename = undefined,
        removeLabel,
        renameLabel,
        renameFieldLabel,
        saveLabel,
        cancelLabel,
        suggestionLabel,
        status = undefined,
    }: {
        /** The committed tags, the caller's. */
        tags: string[];
        /** The text being typed. Bindable. */
        draft?: string;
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
        onadd: (tag: string) => boolean;
        /** A request to rename the tag at an index: return false to refuse it, which keeps the rename open. */
        onrename: (index: number, name: string) => boolean;
        /** A request to remove the tag at an index. */
        onremove: (index: number) => void;
        /** A rename was cancelled: the old name stays, and the caller can drop its rename error. */
        oncancelrename?: () => void;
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
    } = $props();

    const uid = $props.id();
    const fieldId = `tag-editor-field-${uid}`;
    const fieldLabelId = `tag-editor-field-label-${uid}`;
    const addErrorId = `tag-editor-add-error-${uid}`;
    const renameErrorId = `tag-editor-rename-error-${uid}`;
    const renameFieldId = `tag-editor-rename-field-${uid}`;
    let root: HTMLElement | undefined = $state();
    let renaming = $state<number | null>(null);
    let renameText = $state("");

    async function focusControl(control: "rename" | "remove", index: number) {
        await tick();
        const controls =
            root?.querySelectorAll<HTMLElement>(`[data-tag-control="${control}"]`) ?? [];
        const target = controls[Math.min(index, controls.length - 1)];
        (target ?? document.getElementById(fieldId))?.focus();
    }

    async function startRename(index: number) {
        renaming = index;
        renameText = tags[index] ?? "";
        await tick();
        const field = document.getElementById(renameFieldId) as HTMLInputElement | null;
        field?.focus();
        field?.select();
    }

    async function saveRename() {
        if (renaming === null) return;
        const index = renaming;
        if (!onrename(index, renameText.trim())) {
            await tick();
            document.getElementById(renameFieldId)?.focus();
            return;
        }
        renaming = null;
        void focusControl("rename", index);
    }

    function cancelRename() {
        if (renaming === null) return;
        const index = renaming;
        renaming = null;
        oncancelrename?.();
        void focusControl("rename", index);
    }

    function remove(index: number) {
        onremove(index);
        void focusControl("remove", index);
    }

    async function choose(tag: string) {
        if (onadd(tag)) draft = "";
        await tick();
        document.getElementById(fieldId)?.focus();
    }
</script>

<div
    class="tag-editor"
    role="group"
    aria-label={label}
    bind:this={root}
>
    {#if tags.length > 0}
        <TagGroup label={tagsLabel}>
            <ul class="tag-editor-tags">
                {#each tags as tag, index (tag)}
                    <li class="tag-editor-tag">
                        {#if renaming === index}
                            <InlineEditForm
                                label={renameFieldLabel(tag)}
                                editing
                                closeOnSubmit={false}
                                onsubmit={saveRename}
                                oncancel={cancelRename}
                            >
                                <label for={renameFieldId}>{renameFieldLabel(tag)}</label>
                                {#if renameError}
                                    <p
                                        id={renameErrorId}
                                        class="tag-editor-error"
                                    >
                                        {renameError}
                                    </p>
                                {/if}
                                <TextInput
                                    id={renameFieldId}
                                    bind:value={renameText}
                                    autocomplete="off"
                                    aria-invalid={renameError ? "true" : undefined}
                                    aria-describedby={renameError ? renameErrorId : undefined}
                                />
                                <Button type="submit">{saveLabel}</Button>
                                <Button
                                    type="button"
                                    onclick={cancelRename}>{cancelLabel}</Button
                                >
                            </InlineEditForm>
                        {:else}
                            <Tag label="">{tag}</Tag>
                            <Button
                                type="button"
                                data-tag-control="rename"
                                onclick={() => startRename(index)}>{renameLabel(tag)}</Button
                            >
                            <Button
                                type="button"
                                data-tag-control="remove"
                                onclick={() => remove(index)}>{removeLabel(tag)}</Button
                            >
                        {/if}
                    </li>
                {/each}
            </ul>
        </TagGroup>
    {/if}
    <label
        id={fieldLabelId}
        for={fieldId}>{fieldLabel}</label
    >
    {#if addError}
        <p
            id={addErrorId}
            class="tag-editor-error"
        >
            {addError}
        </p>
    {/if}
    <TagInputDiv
        aria-labelledby={fieldLabelId}
        bind:value={draft}
        onadd={(tag) => onadd(tag)}
        inputAttributes={{
            id: fieldId,
            autocomplete: "off",
            "aria-invalid": addError ? "true" : undefined,
            "aria-describedby": addError ? addErrorId : undefined,
        }}
    />
    {#if suggestions.length > 0}
        <ul
            class="tag-editor-suggestions"
            aria-label={suggestionsLabel}
        >
            {#each suggestions as suggestion (suggestion)}
                <li>
                    <Button
                        type="button"
                        onclick={() => choose(suggestion)}
                        >{suggestionLabel ? suggestionLabel(suggestion) : suggestion}</Button
                    >
                </li>
            {/each}
        </ul>
    {/if}
    {#if status !== undefined}
        <p
            class="tag-editor-status"
            role="status"
        >
            {status}
        </p>
    {/if}
</div>
