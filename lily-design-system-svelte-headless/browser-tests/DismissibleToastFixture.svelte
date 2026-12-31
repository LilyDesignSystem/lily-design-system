<script lang="ts">
    // recipes/toast/dismissible-with-a-timer.html in Svelte (tasks.md P85-T12).
    import { tick } from "svelte";
    import Sonner from "../components/Sonner/Sonner.svelte";
    import Toast from "../components/Toast/Toast.svelte";

    type DismissAfter = (message: Element, ms: number, dismiss: () => void) => () => void;
    let { dismissAfter, ms }: { dismissAfter: DismissAfter; ms: number } = $props();

    const messages = $state<{ id: number; text: string; stays: boolean }[]>([]);
    let next = 1;
    let save: HTMLButtonElement;
    let stack: HTMLElement | undefined = $state();

    const add = (text: string, stays: boolean) => messages.push({ id: next++, text, stays });

    async function dismiss(id: number) {
        const at = messages.findIndex((message) => message.id === id);
        const hadFocus = stack!.children[at].contains(document.activeElement);
        messages.splice(at, 1);
        if (!hadFocus) return;
        await tick();
        const buttons = stack!.querySelectorAll("button");
        (buttons[at] ?? buttons[at - 1] ?? save).focus();
    }
</script>

<button
    bind:this={save}
    type="button"
    onclick={() => add("Saved", false)}>Save</button
>
<button
    type="button"
    onclick={() => add("Not sent", true)}>Send</button
>
<Sonner
    label="Messages"
    {@attach (node) => {
        stack = node;
    }}
>
    {#each messages as message (message.id)}
        <Toast
            role={undefined}
            live={null}
            {@attach (node) =>
                message.stays ? undefined : dismissAfter(node, ms, () => dismiss(message.id))}
        >
            <p id="message-{message.id}">{message.text}</p>
            <button
                type="button"
                aria-describedby="message-{message.id}"
                onclick={() => dismiss(message.id)}>Dismiss</button
            >
        </Toast>
    {/each}
</Sonner>
