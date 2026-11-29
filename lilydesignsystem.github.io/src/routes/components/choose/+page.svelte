<script lang="ts">
    // The component chooser (tasks.md P50-T13): two questions, what it is for (the purpose facet, P46) and what kind it is
    // (its category), then the components that fit, narrowed by words if the person likes. Every component answers one pair,
    // so every component is reachable (tests/component-chooser.spec.ts).
    import { LILY_COMPONENTS, PURPOSE_LABEL, type LilyComponent } from "#lib/components.js";

    const KIND_LABEL: Record<string, string> = {
        forms: "Form fields and choices",
        national: "National identifiers",
        pickers: "Pickers",
        buttons: "Buttons",
        links: "Links",
        navigation: "Navigation",
        overlays: "Dialogs, popups and menus",
        tables: "Tables",
        lists: "Lists",
        "data-viz": "Charts and graphs",
        media: "Images, audio and video",
        content: "Other content",
    };
    const PURPOSE_HINT: Record<string, string> = {
        collect: "a field, a choice, an upload: something a person fills in",
        show: "values, records, tables, charts and lists to read",
        navigate: "links, menus and trails that move a person around",
        inform: "messages, alerts and statuses to notice",
        act: "buttons and commands that do something",
        structure: "layout and containers that hold other components",
    };

    let purpose = $state("");
    let kind = $state("");
    let words = $state("");

    const kinds = $derived.by(() => {
        const counts = new Map<string, number>();
        for (const c of LILY_COMPONENTS)
            if (c.purpose === purpose) counts.set(c.category, (counts.get(c.category) ?? 0) + 1);
        return Object.keys(KIND_LABEL)
            .filter((id) => counts.has(id))
            .map((id) => ({ id, label: KIND_LABEL[id] ?? id, count: counts.get(id) ?? 0 }))
            .concat(
                [...counts.keys()]
                    .filter((id) => !(id in KIND_LABEL))
                    .map((id) => ({ id, label: id, count: counts.get(id) ?? 0 })),
            );
    });

    // A purpose with one kind needs no second question.
    const chosenKind = $derived(kinds.length === 1 ? kinds[0].id : kind);

    function choosePurpose(id: string) {
        purpose = id;
        kind = "";
    }

    const results: LilyComponent[] = $derived.by(() => {
        if (!purpose || !chosenKind) return [];
        const q = words.trim().toLowerCase();
        return LILY_COMPONENTS.filter(
            (c) =>
                c.purpose === purpose &&
                c.category === chosenKind &&
                (!q ||
                    c.name.includes(q) ||
                    c.pascal.toLowerCase().includes(q) ||
                    c.description.toLowerCase().includes(q)),
        );
    });
</script>

<svelte:head>
    <title>Choose a component — Lily Design System</title>
    <meta
        name="description"
        content="Answer two questions, what it is for and what kind of thing it is, to find the Lily component that fits."
    />
</svelte:head>

<section class="page-intro compact-intro">
    <h1>Choose a component</h1>
    <p class="page-intro-tagline">
        Two questions, then the components that fit. Or <a href="/components/">browse them all</a>.
    </p>
</section>

<section class="section component-chooser">
    <fieldset class="chooser-question">
        <legend>1. What should it do?</legend>
        {#each Object.entries(PURPOSE_LABEL) as [id, label] (id)}
            <label class="chooser-option">
                <input
                    type="radio"
                    name="purpose"
                    value={id}
                    checked={purpose === id}
                    onchange={() => choosePurpose(id)}
                />
                <span><strong>{label}</strong>: {PURPOSE_HINT[id] ?? ""}</span>
            </label>
        {/each}
    </fieldset>

    {#if purpose && kinds.length > 1}
        <fieldset class="chooser-question">
            <legend>2. What kind of thing is it?</legend>
            {#each kinds as k (k.id)}
                <label class="chooser-option">
                    <input
                        type="radio"
                        name="kind"
                        value={k.id}
                        bind:group={kind}
                    />
                    <span>{k.label} ({k.count})</span>
                </label>
            {/each}
        </fieldset>
    {/if}

    {#if purpose && chosenKind}
        <h2 id="chooser-results">Components that fit</h2>
        <label
            for="chooser-words"
            class="chooser-words-label">Narrow by words (optional)</label
        >
        <input
            id="chooser-words"
            class="component-search"
            type="search"
            autocomplete="off"
            bind:value={words}
        />
        {#if results.length}
            <ul
                class="component-list component-list-stacked"
                aria-labelledby="chooser-results"
            >
                {#each results as component (component.name)}
                    <li class="component-list-item">
                        <a
                            class="component-list-item-link"
                            href="/components/{component.name}/"
                        >
                            <span class="component-list-item-name">{component.name}</span>
                        </a>:
                        <span class="component-list-item-description">{component.description}</span>
                    </li>
                {/each}
            </ul>
        {:else}
            <p>No component matches those words. Clear them, or change an answer.</p>
        {/if}
    {/if}
</section>

<style>
    .chooser-question {
        margin: 0 0 1.5rem;
        padding: 1rem;
        border: 1px solid var(--lily-border, currentColor);
        border-radius: 0.5rem;
        min-inline-size: 0;
    }
    .chooser-question legend {
        font-weight: 600;
        padding-inline: 0.25rem;
    }
    .chooser-option {
        display: flex;
        gap: 0.5rem;
        align-items: baseline;
        padding-block: 0.375rem;
    }
    .chooser-words-label {
        display: block;
        font-weight: 600;
        margin: 0.5rem 0;
    }
</style>
