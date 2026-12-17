<script lang="ts">
    // Expandable rows and long text (tasks.md P96-T15, from the Roadmaps tracker's "Reading and editing records").
    //
    // - ExpandableList (CollectionList + Expander): a native list with one disclosure button per row and the row's own
    //   Move and Edit buttons beside it, never inside it. A press on the summary opens the row; Move and Edit keep their
    //   own targets, so they never open or close it. This page's CSS stretches the disclosure button over the row's
    //   summary line for pointer users, with the actions above it.
    // - ClippedText: "Show more" only when the caller's line clamp clips the text, measured again after a resize, a
    //   language change and a font load; the focused "Show less" stays until focus leaves it.
    // The Welsh text is an unreviewed draft. e2e/expandable-rows.spec.ts checks it.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import Button from "#lib/components/Button/Button.svelte";
    import ExpandableList from "#lib/compositions/ExpandableList.svelte";
    import ClippedText from "#lib/compositions/ClippedText.svelte";

    type Item = { id: string; title: string; summary: string; detail: string };
    let items = $state<Item[]>([
        {
            id: "item-1",
            title: "Electronic prescriptions in community pharmacies",
            summary: "Now",
            detail: "Pharmacies receive prescriptions from GP practices electronically, without paper.",
        },
        {
            id: "item-2",
            title: "Shared care record for urgent care",
            summary: "Next",
            detail: "Clinicians in urgent care see the medicines and allergies a GP practice has recorded.",
        },
        {
            id: "item-3",
            title: "Appointment reminders by text message",
            summary: "Later",
            detail: "People get a reminder two days before a hospital appointment, with a way to rearrange it.",
        },
    ]);
    let open = $state<string[]>([]);
    let said = $state("");

    function move(id: string, by: number) {
        const from = items.findIndex((item) => item.id === id);
        const to = from + by;
        if (from < 0 || to < 0 || to >= items.length) return;
        const next = [...items];
        const [item] = next.splice(from, 1);
        next.splice(to, 0, item);
        items = next;
        said = `Moved ${item.title} to position ${to + 1} of ${items.length}.`;
    }

    // Long text: English and Welsh, so the language change re-measures the clamp.
    const words = {
        en: {
            label: "Language",
            short: "Pharmacies receive prescriptions electronically.",
            long: "Pharmacies receive prescriptions from GP practices electronically, without paper. A person can choose a pharmacy near home or work, and change it at any time.",
            more: "Show more of the summary",
            less: "Show less of the summary",
        },
        cy: {
            label: "Iaith",
            short: "Mae fferyllfeydd yn derbyn presgripsiynau gan feddygfeydd teulu yn electronig, heb bapur. Gall person ddewis fferyllfa ger ei gartref neu ei waith, ei newid ar unrhyw adeg, a chasglu ei feddyginiaethau heb fynd â ffurflen bapur yno yn gyntaf. Mae'r fferyllfa yn gweld y presgripsiwn cyn gynted ag y caiff ei lofnodi, ac yn gallu paratoi'r feddyginiaeth cyn i'r person gyrraedd.",
            long: "Mae fferyllfeydd yn derbyn presgripsiynau gan feddygfeydd teulu yn electronig, heb bapur. Gall person ddewis fferyllfa ger ei gartref neu ei waith, ei newid ar unrhyw adeg, a chasglu ei feddyginiaethau heb fynd â ffurflen bapur yno yn gyntaf. Mae'r fferyllfa yn gweld y presgripsiwn cyn gynted ag y caiff ei lofnodi.",
            more: "Dangos mwy o'r crynodeb",
            less: "Dangos llai o'r crynodeb",
        },
    };
    let language = $state<"en" | "cy">("en");
    const t = $derived(words[language]);
</script>

<svelte:head>
    <title>Expandable rows and long text — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Expandable rows and long text</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>

    <h2>Roadmap items</h2>
    <p>
        Open a row by its title to see its details. Move and Edit are separate buttons: pressing one
        never opens or closes the row.
    </p>
    <ExpandableList
        label="Roadmap items"
        rows={items}
        bind:expanded={open}
        rowLabel={(item) => item.title}
    >
        {#snippet summary(item)}
            <span class="expandable-rows-title">{item.title}</span>
            <span class="expandable-rows-flag">{item.summary}</span>
        {/snippet}
        {#snippet details(item)}
            <p>{item.detail}</p>
        {/snippet}
        {#snippet actions(item)}
            <Button
                type="button"
                onclick={() => move(item.id, -1)}
                >Move up <span class="screen-reader-span">{item.title}</span></Button
            >
            <Button
                type="button"
                onclick={() => move(item.id, 1)}
                >Move down <span class="screen-reader-span">{item.title}</span></Button
            >
            <Button
                type="button"
                onclick={() => (said = `Editing ${item.title}.`)}
                >Edit <span class="screen-reader-span">{item.title}</span></Button
            >
        {/snippet}
    </ExpandableList>
    <p
        class="expandable-rows-status"
        role="status"
    >
        {said}
    </p>

    <h2>Long text</h2>
    <p>
        The summary is clamped to three lines by this page's CSS. "Show more" appears only when the
        clamp cuts the text off, and is measured again when the width, the language or a font
        changes.
    </p>
    <label for="expandable-rows-language">{t.label}</label>
    <select
        id="expandable-rows-language"
        class="select"
        bind:value={language}
    >
        <option value="en">English</option>
        <option value="cy">Cymraeg</option>
    </select>

    <h3>Short summary</h3>
    <div data-testid="short-summary">
        <ClippedText
            lang={language}
            moreLabel={t.more}
            lessLabel={t.less}>{t.short}</ClippedText
        >
    </div>

    <h3>Long summary</h3>
    <div data-testid="long-summary">
        <ClippedText
            lang={language}
            moreLabel={t.more}
            lessLabel={t.less}>{t.long}</ClippedText
        >
    </div>
</main>

<style>
    /* The line limit is the caller's (this page's), not the composition's. */
    :global(.clipped-text-body[data-clamped]) {
        display: -webkit-box;
        -webkit-box-orient: vertical;
        -webkit-line-clamp: 3;
        line-clamp: 3;
        overflow: hidden;
    }
    /* The disclosure button covers its row's summary line for pointer users; the actions sit above it. */
    :global(.expandable-list-row > .expander) {
        position: relative;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: var(--lily-space-sm, 0.5rem);
    }
    :global(.expandable-list-row .expander-trigger) {
        flex: 1 1 12rem;
        text-align: start;
    }
    :global(.expandable-list-row .expander-actions),
    :global(.expandable-list-row .expander-content) {
        position: relative;
        z-index: 1;
    }
    :global(.expandable-list-row .expander-content) {
        flex-basis: 100%;
    }
    .expandable-rows-flag {
        margin-inline-start: var(--lily-space-sm, 0.5rem);
    }
</style>
