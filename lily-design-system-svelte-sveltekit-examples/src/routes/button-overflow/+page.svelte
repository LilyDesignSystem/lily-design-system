<script lang="ts">
    // A tool bar that does not clip (docs/patterns/button-overflow, tasks.md P92-T2): the actions that do not fit move into a
    // "More actions" menu, keeping their names and order. A hidden copy of the bar, at its natural width, is measured; it
    // grows with the text size, so zoom and larger text move actions too. Without script every button is shown and wraps.
    import Header from "#lib/components/Header/Header.svelte";
    import BackLink from "#lib/components/BackLink/BackLink.svelte";
    import ToolBar from "#lib/components/ToolBar/ToolBar.svelte";
    import ToolBarButton from "#lib/components/ToolBarButton/ToolBarButton.svelte";
    import DropdownMenu from "#lib/components/DropdownMenu/DropdownMenu.svelte";
    import MenuItem from "#lib/components/MenuItem/MenuItem.svelte";
    import { tick } from "svelte";

    const actions = [
        "Save draft",
        "Send for review",
        "Duplicate",
        "Export as PDF",
        "Move to archive",
        "Delete",
    ];

    let shown = $state(actions.length);
    let chosen = $state("");
    let box: HTMLElement | undefined = $state();

    function fit(node: HTMLElement) {
        const ruler = node.querySelector<HTMLElement>(".button-overflow-ruler > div")!;
        async function measure() {
            const items = [...ruler.children] as HTMLElement[];
            const more = items.pop()!.offsetWidth;
            // The room inside the bar: its padding and border are the theme's.
            const bar = node.querySelector<HTMLElement>(".tool-bar")!;
            const style = getComputedStyle(bar);
            const gap = parseFloat(style.columnGap) || 0;
            const room =
                bar.clientWidth -
                parseFloat(style.paddingInlineStart) -
                parseFloat(style.paddingInlineEnd);
            let used = 0;
            let count = 0;
            for (const [index, item] of items.entries()) {
                used += item.offsetWidth + (index ? gap : 0);
                // Keep room for "More" unless this is the last action.
                if (used + (index < items.length - 1 ? gap + more : 0) > room) break;
                count = index + 1;
            }
            if (count === shown) return;
            const held = node.querySelector(".tool-bar")?.contains(document.activeElement);
            shown = count;
            await tick();
            // The focused button moved into the menu: keep focus in the bar, on the control that now holds it.
            if (held && document.activeElement === document.body)
                node.querySelector<HTMLElement>(".tool-bar .dropdown-menu-trigger")?.focus();
        }
        const observer = new ResizeObserver(() => void measure());
        observer.observe(node);
        observer.observe(ruler);
        return () => observer.disconnect();
    }
</script>

<svelte:head>
    <title>Button overflow — Lily Design System</title>
</svelte:head>

<Header label="Site header">
    <div class="page-wrapper">
        <h1>Button overflow</h1>
    </div>
</Header>

<main class="page-wrapper">
    <BackLink href="/">Back to examples</BackLink>
    <p>
        Actions that do not fit on one line move into a "More actions" menu, in the same order and
        with the same names. Narrow the window or zoom in to see it.
    </p>

    <div
        class="button-overflow"
        bind:this={box}
        {@attach fit}
    >
        <div
            class="button-overflow-ruler"
            aria-hidden="true"
            inert
        >
            <div>
                {#each actions as action (action)}
                    <button
                        type="button"
                        class="tool-bar-button">{action}</button
                    >
                {/each}
                <button
                    type="button"
                    class="tool-bar-button dropdown-menu-trigger">More</button
                >
            </div>
        </div>
        <ToolBar label="Document actions">
            {#each actions.slice(0, shown) as action (action)}
                <ToolBarButton onclick={() => (chosen = action)}>{action}</ToolBarButton>
            {/each}
            {#if shown < actions.length}
                <DropdownMenu
                    label="More actions"
                    triggerAttributes={{ class: "tool-bar-button" }}
                >
                    {#snippet trigger()}More{/snippet}
                    {#each actions.slice(shown) as action (action)}
                        <MenuItem onclick={() => (chosen = action)}>{action}</MenuItem>
                    {/each}
                </DropdownMenu>
            {/if}
        </ToolBar>
    </div>

    <p role="status">{chosen ? `You chose: ${chosen}` : ""}</p>
    <p>Source: <code>docs/patterns/button-overflow/index.md</code>.</p>
</main>

<style>
    .button-overflow {
        position: relative;
    }
    /* The ruler takes no room and can never make the page scroll. */
    .button-overflow-ruler {
        position: absolute;
        inset-inline: 0;
        block-size: 0;
        overflow: hidden;
        visibility: hidden;
    }
    .button-overflow-ruler > div {
        display: flex;
        inline-size: max-content;
    }
    .button-overflow :global(.tool-bar) {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
    }
    .button-overflow :global(.tool-bar-button),
    .button-overflow :global(.dropdown-menu-trigger),
    .button-overflow-ruler button {
        white-space: nowrap;
    }
</style>
