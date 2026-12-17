<script lang="ts">
    // A dialog whose content loads after it opens (tasks.md P96-T21; recipes/dialog/deferred-content.html). The shell
    // opens at once with its heading and Close, so Escape works while loading; a failure keeps Retry and Close; the form
    // that arrives takes focus only if this dialog is still the top modal, so a session warning above it keeps focus.
    // The test settles each load with finish().
    import { tick } from "svelte";
    import Dialog from "../components/Dialog/Dialog.svelte";
    import TimeoutDialog from "../components/TimeoutDialog/TimeoutDialog.svelte";
    import { isTopModal } from "../components/Dialog/modal";

    let open = $state(false);
    let warning = $state(false);
    let status: "loading" | "failed" | "ready" = $state("loading");
    let attempt = 0;
    let settle: ((ok: boolean) => void) | undefined;
    const shell = () => document.getElementById("deferred") as HTMLDialogElement | null;

    export function finish(ok: boolean) {
        settle?.(ok);
    }
    export function setWarning(value: boolean) {
        warning = value;
    }

    async function load() {
        const mine = ++attempt;
        status = "loading";
        const ok = await new Promise<boolean>((resolve) => (settle = resolve));
        // Closed, or loaded again, in the meantime: this answer is dropped.
        if (mine !== attempt || !open) return;
        if (!ok) {
            status = "failed";
            return;
        }
        status = "ready";
        await tick();
        const node = shell();
        if (node && isTopModal(node)) node.querySelector<HTMLElement>("input")?.focus();
    }

    function retry() {
        // The Retry button goes with the alert: keep focus in the dialog, where the status is announced.
        shell()?.focus();
        void load();
    }
</script>

<button
    type="button"
    id="opener"
    onclick={() => {
        open = true;
        void load();
    }}>Edit product details</button
>
<Dialog
    bind:open
    label=""
    id="deferred"
    aria-labelledby="deferred-heading"
    aria-busy={status === "loading" ? "true" : undefined}
>
    {#snippet children()}
        <h2 id="deferred-heading">Edit product details</h2>
        <button
            class="button"
            type="button"
            id="dismiss"
            onclick={() => (open = false)}>Close</button
        >
        {#if status === "loading"}
            <div
                class="loading"
                role="status"
                aria-live="polite"
            >
                Loading the form
            </div>
        {:else if status === "failed"}
            <div
                class="alert"
                data-type="error"
                role="alert"
            >
                <p>The form could not be loaded.</p>
                <button
                    class="button"
                    type="button"
                    id="retry"
                    onclick={retry}>Retry</button
                >
                <button
                    class="button"
                    type="button"
                    id="close-failed"
                    onclick={() => (open = false)}>Close</button
                >
            </div>
        {:else}
            <form
                class="record-editor"
                aria-label="Product details"
            >
                <label for="product-name">Product name</label>
                <input
                    id="product-name"
                    value="Electronic patient records"
                />
            </form>
        {/if}
    {/snippet}
</Dialog>
<TimeoutDialog
    label="Your session is about to end"
    bind:open={warning}
>
    <button
        type="button"
        id="stay"
        onclick={() => (warning = false)}>Stay signed in</button
    >
    <button type="button">Sign out</button>
</TimeoutDialog>
