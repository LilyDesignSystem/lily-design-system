<script lang="ts">
    import { page } from "$app/state";
    import { ClipboardCopyButton } from "@lilydesignsystem/svelte-headless";
    import { LILY_COMPONENTS } from "#lib/components.js";
    import { LILY_FRAMEWORKS } from "#lib/frameworks.js";

    const SLUGS = new Set(LILY_COMPONENTS.map((c) => c.name));

    let { children } = $props();

    // Only a component's own page (/components/{slug}/) offers its Markdown, never the index or the chooser
    // (/components/choose/), which have none.
    const slug = $derived.by(() => {
        const found = /^\/components\/([a-z0-9-]+)\/$/.exec(page.url.pathname)?.[1];
        return found && SLUGS.has(found) ? found : undefined;
    });
    const publicMarkdownUrl = $derived(
        slug ? `https://lilydesignsystem.com/components/${slug}.md` : "",
    );
    const chatGptUrl = $derived(
        publicMarkdownUrl ? `https://chatgpt.com/?q=${encodeURIComponent(publicMarkdownUrl)}` : "",
    );
    const claudeUrl = $derived(
        publicMarkdownUrl ? `https://claude.ai/new?q=${encodeURIComponent(publicMarkdownUrl)}` : "",
    );

    // The button copies exactly the served file, fetched from the same URL as the visible link; the site holds no second copy.
    let markdown = $state("");
    let status = $state("");

    $effect(() => {
        markdown = "";
        status = "";
        if (!slug) return;
        const wanted = slug;
        fetch(`/components/${wanted}.md`)
            .then((response) => (response.ok ? response.text() : ""))
            .then((text) => {
                if (slug === wanted) markdown = text;
            })
            .catch(() => {});
    });
</script>

{@render children()}

{#if slug}
    <nav
        class="framework-nav"
        aria-labelledby="frameworks-heading"
        style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 1rem;"
    >
        <h2 id="frameworks-heading">{slug} in your framework</h2>
        <p>
            How to install, import and use it, with that framework's own documentation and source:
        </p>
        <ul>
            {#each LILY_FRAMEWORKS.filter((framework) => !framework.missing.includes(slug)) as framework (framework.id)}
                <li><a href="/{framework.id}/components/{slug}/">{framework.label}</a></li>
            {/each}
        </ul>
    </nav>
{/if}

{#if slug}
    <section
        class="component-markdown"
        aria-labelledby="markdown-heading"
        style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;"
    >
        <h2 id="markdown-heading">Markdown</h2>
        <p>
            This page as Markdown, for people and AI tools:
            <a href={`/components/${slug}.md`}>{slug}.md</a>
        </p>
        <ul aria-label="Use this component documentation">
            <li><a href={chatGptUrl}>Open in ChatGPT</a></li>
            <li><a href={claudeUrl}>Open in Claude</a></li>
            <li>
                <a
                    href={`https://github.com/LilyDesignSystem/lily-design-system/tree/main/components/${slug}`}
                    >View source</a
                >
            </li>
        </ul>
        {#if markdown}
            <ClipboardCopyButton
                text={markdown}
                label="Copy Markdown"
                onsuccess={() => (status = "Markdown copied")}
                onerror={() => (status = "Copying failed")}>Copy Markdown</ClipboardCopyButton
            >
        {/if}
        <p
            role="status"
            aria-live="polite"
        >
            {status}
        </p>
    </section>
{/if}
