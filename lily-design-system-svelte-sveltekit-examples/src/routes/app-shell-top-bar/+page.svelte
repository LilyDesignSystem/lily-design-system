<script lang="ts">
    // AppShell's built-in top bar: no header snippet, so the shell draws the menu button, the brand and the end
    // controls itself. e2e/app-shell-top-bar.spec.ts checks it; /app-shell shows the app's own header.
    import { MediaQuery } from "svelte/reactivity";
    import Button from "#lib/components/Button/Button.svelte";
    import AppShell from "#lib/compositions/AppShell.svelte";

    const desktop = new MediaQuery("(min-width: 64rem)");
    let helpShown = $state(false);
</script>

<svelte:head>
    <title>An app shell with a top bar — Lily Design System</title>
</svelte:head>

<AppShell
    skipLabel="Skip to main content"
    headerLabel="Roadmaps service"
    navigationLabel="Roadmaps"
    menuLabel="Menu"
    foldLabel="Navigation panel"
    desktop={desktop.current}
>
    {#snippet brand()}
        <a href="/app-shell-top-bar">Roadmaps</a>
    {/snippet}

    {#snippet end()}
        <Button
            type="button"
            data-variant="secondary"
            aria-pressed={helpShown}
            onclick={() => (helpShown = !helpShown)}>Help</Button
        >
    {/snippet}

    {#snippet navigation()}
        <ul>
            <li><a href="#overview">Overview</a></li>
            <li><a href="/">All examples</a></li>
        </ul>
    {/snippet}

    <h1 id="overview">Roadmaps overview</h1>
    <p>
        The bar above is the shell's own: a menu button on a narrow screen, the service's name, and
        its controls.
    </p>
    {#if helpShown}
        <p>Ask the cardiac network team for help with a roadmap.</p>
    {/if}
</AppShell>
