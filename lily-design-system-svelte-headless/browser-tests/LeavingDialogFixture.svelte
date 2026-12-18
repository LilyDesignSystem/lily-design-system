<script lang="ts">
    // A modal that leaves with motion (docs/patterns/motion, "A dialog that leaves with motion"; tasks.md P85-T21): every way
    // of closing it goes through `leave`, which keeps it open, and so modal, until its own animation has ended.
    import Dialog from "../components/Dialog/Dialog.svelte";

    let open = $state(false);
    let leaving = $state(false);
    let rows = $state(["Ana", "Ben"]);
    let deletes = $state(0);
    let behind = $state(0);
    let dialog: HTMLElement | undefined = $state();
    let heading: HTMLElement | undefined = $state();

    async function leave() {
        if (leaving) return;
        leaving = true;
        // The next frame has the leaving style, and so its animation; with reduced motion there is none to wait for.
        await new Promise(requestAnimationFrame);
        const root = dialog?.closest("dialog");
        await Promise.allSettled((root?.getAnimations() ?? []).map((a) => a.finished));
        leaving = false;
        open = false;
    }

    function remove() {
        if (leaving) return; // a second press while it leaves
        deletes += 1;
        rows = rows.slice(1);
        leave();
    }

    export const counts = () => ({ deletes, behind, open });
</script>

<h1
    bind:this={heading}
    tabindex="-1"
>
    People
</h1>
{#each rows as row (row)}
    <button
        type="button"
        onclick={() => (open = true)}>Delete {row}</button
    >
{/each}
<button
    type="button"
    class="behind"
    onclick={() => (behind += 1)}>Behind</button
>

<Dialog
    label="Delete this person?"
    class={leaving ? "leaving" : ""}
    returnFocus={() => (deletes ? heading : undefined)}
    bind:open={() => open, (value) => (value ? (open = true) : leave())}
>
    <button
        bind:this={dialog}
        type="button"
        onclick={remove}>Delete</button
    >
    <button
        type="button"
        onclick={leave}>Cancel</button
    >
</Dialog>

<style>
    .behind {
        position: fixed;
        inset: 0;
    }
    h1,
    button:not(.behind) {
        position: relative;
        z-index: 1;
    }
    @media (prefers-reduced-motion: no-preference) {
        :global(dialog.leaving) {
            animation: leave 300ms ease-in forwards;
        }
    }
    @keyframes leave {
        to {
            opacity: 0;
            translate: 0 1rem;
        }
    }
</style>
