<script lang="ts">
    // Inline creation (tasks.md P96-T16, from the Roadmaps tracker's "Reading and editing records", Quick add). The
    // InlineCreateForm composition: Button + InlineEditForm (closeOnSubmit={false}) + TextInput + Dialog.
    //
    // - Type a title and Add: a fresh draft starts in the same field, focus kept there.
    // - Type a title, open "Add more details" and cancel: the title and focus come back to the inline field.
    // - This page validates (a title is needed, and is at most 80 characters) and decides when to clear the draft.
    // The same flow adds an item to a roadmap and a person to a directory. e2e/inline-create.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import TextInput from "#lib/components/TextInput/TextInput.svelte";
    import InlineCreateForm from "#lib/compositions/InlineCreateForm.svelte";

    const MAX = 80;
    function problem(title: string): string | undefined {
        if (title.trim() === "") return "Enter a title";
        if (title.trim().length > MAX) return `The title must be ${MAX} characters or fewer`;
        return undefined;
    }

    // A roadmap item: an addition stays pending until it is published.
    let items = $state<string[]>(["Electronic prescriptions"]);
    let itemTitle = $state("");
    let itemError = $state<string | undefined>();
    let itemSaid = $state("");
    let itemDetail = $state("");

    function addItem(title: string, detail = "") {
        itemError = problem(title);
        if (itemError) return false;
        const tidied = title.trim().replace(/\s+/g, " ");
        items = [...items, tidied];
        itemTitle = "";
        itemDetail = "";
        itemSaid = detail
            ? `Added ${tidied}, with details. Pending until published.`
            : `Added ${tidied}. Pending until published.`;
        return true;
    }

    // A directory entry: the same flow, other words.
    let people = $state<string[]>(["Sam Okoro"]);
    let personName = $state("");
    let personError = $state<string | undefined>();
    let personSaid = $state("");
    let personRole = $state("");

    function addPerson(name: string) {
        personError = name.trim() === "" ? "Enter a name" : undefined;
        if (personError) return false;
        people = [...people, name.trim()];
        personName = "";
        personRole = "";
        personSaid = `Added ${name.trim()} to the directory.`;
        return true;
    }
</script>

<svelte:head>
    <title>Inline creation — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Inline creation</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Add an item by its title in place, or open the full editor for more details. Cancelling the
        full editor brings you back to the title you typed.
    </p>

    <section aria-labelledby="inline-create-items">
        <h2 id="inline-create-items">Roadmap items</h2>
        <ul class="inline-create-list">
            {#each items as item, index (index)}<li>{item}</li>{/each}
        </ul>
        <InlineCreateForm
            bind:title={itemTitle}
            openLabel="Add an item"
            formLabel="Add an item"
            fieldLabel="Item title"
            addLabel="Add"
            moreLabel="Add more details"
            cancelLabel="Cancel"
            editorLabel="New roadmap item"
            error={itemError}
            onadd={(title) => addItem(title)}
            oncancel={() => {
                itemTitle = "";
                itemError = undefined;
            }}
        >
            {#snippet editor(title, done)}
                <h2>New roadmap item</h2>
                <form
                    onsubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        if (addItem(String(data.get("title")), itemDetail)) done(true);
                    }}
                >
                    <label for="inline-create-editor-title">Title</label>
                    <TextInput
                        id="inline-create-editor-title"
                        name="title"
                        value={title}
                    />
                    <label for="inline-create-editor-detail">Details</label>
                    <TextInput
                        id="inline-create-editor-detail"
                        bind:value={itemDetail}
                    />
                    <Button type="submit">Add item</Button>
                    <Button
                        type="button"
                        onclick={() => done(false)}>Cancel</Button
                    >
                </form>
            {/snippet}
        </InlineCreateForm>
        <p
            class="inline-create-status"
            role="status"
        >
            {itemSaid}
        </p>
    </section>

    <section aria-labelledby="inline-create-people">
        <h2 id="inline-create-people">Directory</h2>
        <ul class="inline-create-list">
            {#each people as person, index (index)}<li>{person}</li>{/each}
        </ul>
        <InlineCreateForm
            bind:title={personName}
            openLabel="Add a person"
            formLabel="Add a person"
            fieldLabel="Name"
            addLabel="Add"
            moreLabel="Add role and contact"
            cancelLabel="Cancel"
            editorLabel="New directory entry"
            error={personError}
            onadd={(name) => addPerson(name)}
            oncancel={() => {
                personName = "";
                personError = undefined;
            }}
        >
            {#snippet editor(name, done)}
                <h2>New directory entry</h2>
                <form
                    onsubmit={(event) => {
                        event.preventDefault();
                        const data = new FormData(event.currentTarget);
                        if (addPerson(String(data.get("name")))) done(true);
                    }}
                >
                    <label for="inline-create-editor-name">Name</label>
                    <TextInput
                        id="inline-create-editor-name"
                        name="name"
                        value={name}
                    />
                    <label for="inline-create-editor-role">Role</label>
                    <TextInput
                        id="inline-create-editor-role"
                        bind:value={personRole}
                    />
                    <Button type="submit">Add person</Button>
                    <Button
                        type="button"
                        onclick={() => done(false)}>Cancel</Button
                    >
                </form>
            {/snippet}
        </InlineCreateForm>
        <p
            class="inline-create-status"
            role="status"
        >
            {personSaid}
        </p>
    </section>
</main>
