<script lang="ts">
    // recipes/dialog/resolve-conflicts.html in Svelte (tasks.md P85-T18).
    import { tick } from "svelte";
    import Dialog from "../components/Dialog/Dialog.svelte";
    import Fieldset from "../components/Fieldset/Fieldset.svelte";

    let open = $state(true);
    let left = $state(["Phone", "Ward", "Email"]);
    const kept = $state<Record<string, string>>({});
    let saves = $state(0);
    let root: HTMLElement | undefined = $state();

    async function decide(field: string, value: string) {
        const at = left.indexOf(field);
        kept[field] = value;
        left = left.filter((name) => name !== field);
        await tick();
        const decisions = root!.querySelectorAll<HTMLElement>("fieldset");
        const next = decisions[Math.min(at, decisions.length - 1)];
        (next ?? root!.querySelector<HTMLElement>("#conflicts-left"))!.focus();
    }

    export const result = () => ({ left: [...left], kept: { ...kept }, saves });
</script>

<Dialog
    label="Choose which changes to keep"
    bind:open
>
    <div bind:this={root}>
        {#each left as field (field)}
            <Fieldset
                legend={field}
                tabindex={-1}
                aria-describedby="conflicts-left"
            >
                <button
                    type="button"
                    onclick={() => decide(field, "yours")}>Keep yours: {field}</button
                >
                <button
                    type="button"
                    onclick={() => decide(field, "theirs")}>Keep Ana's: {field}</button
                >
            </Fieldset>
        {/each}
        <p
            id="conflicts-left"
            tabindex="-1"
        >
            {left.length
                ? `Left to settle: ${left.length}`
                : "Every change is settled. Nothing is saved yet."}
        </p>
        {#if !left.length}
            <button
                type="button"
                onclick={() => (saves += 1)}>Save</button
            >
        {/if}
    </div>
</Dialog>
