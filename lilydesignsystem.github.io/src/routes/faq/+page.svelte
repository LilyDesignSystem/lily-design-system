<script lang="ts">
    import { onMount } from "svelte";

    let { data } = $props();

    // The search box (tasks.md P50-T16) needs script, so it appears only once the page has hydrated; without script every
    // answer is shown.
    let ready = $state(false);
    let query = $state("");
    let shown = $state(0);
    let total = $state(0);
    let answers: HTMLElement | undefined = $state();

    onMount(() => {
        ready = true;
    });

    $effect(() => {
        if (!answers) return;
        const words = query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
        const entries = [...answers.querySelectorAll<HTMLElement>(".faq-entry")];
        let count = 0;
        for (const entry of entries) {
            const text = (entry.textContent ?? "").toLocaleLowerCase();
            const match = words.every((word) => text.includes(word));
            entry.hidden = !match;
            if (match) count += 1;
        }
        for (const group of answers.querySelectorAll<HTMLElement>(".faq-group")) {
            const own = group.querySelectorAll(".faq-entry");
            group.hidden =
                words.length > 0 &&
                own.length > 0 &&
                group.querySelectorAll(".faq-entry:not([hidden])").length === 0;
        }
        shown = count;
        total = entries.length;
    });
</script>

<svelte:head>
    <title>FAQ — Lily Design System</title>
    {@html data.structuredData}
    <meta
        name="description"
        content="Answers for people new to Lily: what it is, how to try and install it, how to style and translate it, whether it makes a service accessible, and where to get help."
    />
</svelte:head>

<section class="page-intro">
    <h1>Frequently asked questions</h1>
    <p class="page-intro-tagline">
        Rendered from the repository's
        <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/faq/index.md"
            >docs/faq/index.md</a
        >
        at build time. For installation step by step, see
        <a href="/getting-started/">Getting started</a>; for more troubleshooting and support,
        <a href="/help/">Help</a>; for good habits, <a href="/best-practices/">Best practices</a>
        and
        <a href="/accessibility-recipes/">Accessibility recipes</a>.
    </p>
</section>

<section
    class="prose faq-search"
    aria-label="Search the questions"
>
    {#if ready}
        <label for="faq-search">Search the questions and troubleshooting answers</label>
        <input
            id="faq-search"
            type="search"
            bind:value={query}
            autocomplete="off"
            spellcheck="false"
        />
    {/if}
    <p
        role="status"
        class="faq-search-status"
    >
        {#if query.trim()}{shown} of {total} answers match{/if}
    </p>
</section>

<section
    class="prose doc-render"
    bind:this={answers}
>
    {@html data.html}
</section>
