<script lang="ts">
    // A controlled tag input (tasks.md P96-T16, from the Roadmaps tracker's "Reading and editing records", the tags
    // field). The TagEditor composition: TagGroup + Tag + Button + InlineEditForm + TextInput + TagInputDiv.
    //
    // This page owns the rules: a tag is at most 24 characters, and two tags may not differ only by case. A refused
    // addition keeps the draft; a refused rename keeps the new name until Cancel; removing a tag by keyboard moves focus
    // to the next Remove button. A long tag in use wraps inside its button through the themes' own overflow-wrap.
    // e2e/tag-editor.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import TagEditor from "#lib/compositions/TagEditor.svelte";

    const MAX = 24;
    const inUse = [
        "Cardiology",
        "Community pharmacy",
        "Digital front door",
        "Pneumonoultramicroscopicsilicovolcanoconiosis screening",
        "Maternity",
    ];

    let tags = $state<string[]>(["Cardiology", "Maternity", "Pharmacy"]);
    let draft = $state("");
    let addError = $state<string | undefined>();
    let renameError = $state<string | undefined>();
    let said = $state("");

    const same = (a: string, b: string) => a.toLocaleLowerCase() === b.toLocaleLowerCase();
    function problem(tag: string, except = -1): string | undefined {
        if (tag === "") return "Enter a tag";
        if (tag.length > MAX) return `A tag must be ${MAX} characters or fewer`;
        if (tags.some((t, i) => i !== except && same(t, tag))) return `${tag} is already a tag`;
        return undefined;
    }

    function add(tag: string) {
        addError = problem(tag);
        if (addError) return false;
        tags = [...tags, tag];
        said = `Added ${tag}.`;
        return true;
    }

    function rename(index: number, name: string) {
        renameError = problem(name, index);
        if (renameError) return false;
        const old = tags[index];
        tags = tags.map((t, i) => (i === index ? name : t));
        said = `Renamed ${old} to ${name}.`;
        return true;
    }

    function remove(index: number) {
        const tag = tags[index];
        tags = tags.filter((_, i) => i !== index);
        renameError = undefined;
        said = `Removed ${tag}.`;
    }

    // Existing tags not yet chosen, that contain the draft so far.
    const offered = $derived(
        inUse.filter(
            (tag) =>
                !tags.some((t) => same(t, tag)) &&
                tag.toLocaleLowerCase().includes(draft.trim().toLocaleLowerCase()),
        ),
    );
</script>

<svelte:head>
    <title>A controlled tag input — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>A controlled tag input</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Type a tag and press Enter, or choose one already in use. A tag that is refused stays in the
        field for you to correct. Tags are at most {MAX} characters, and two tags may not differ only
        by case.
    </p>
    <TagEditor
        {tags}
        bind:draft
        label="Tags"
        tagsLabel="Current tags"
        fieldLabel="Add a tag"
        suggestions={offered}
        suggestionsLabel="Tags in use"
        {addError}
        {renameError}
        onadd={add}
        onrename={rename}
        onremove={remove}
        oncancelrename={() => (renameError = undefined)}
        removeLabel={(tag) => `Remove ${tag}`}
        renameLabel={(tag) => `Rename ${tag}`}
        renameFieldLabel={(tag) => `New name for ${tag}`}
        saveLabel="Save"
        cancelLabel="Cancel"
        suggestionLabel={(tag) => `Add ${tag}`}
        status={said}
    />
</main>
