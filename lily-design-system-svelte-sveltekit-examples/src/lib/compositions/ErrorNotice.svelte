<script
    lang="ts"
    module
>
    /** A single error item: plain text or a link pointing to an invalid field (`href="#field-id"`). */
    export type ErrorNoticeItem = string | { text: string; href?: string };
</script>

<script lang="ts">
    // ErrorNotice: a concise composition over Lily's headless ErrorSummary.
    //
    // Renders nothing when empty, accepts a single message string, a list of strings or
    // `{ text, href }` field-linked items, or a custom children snippet. The heading `title`
    // is always supplied by the consumer (e.g. `{...errorSummaryMessages(pack)}`).
    import type { Snippet } from "svelte";
    import ErrorSummary from "#lib/components/ErrorSummary/ErrorSummary.svelte";

    let {
        class: className = "",
        title,
        message = undefined,
        errors = undefined,
        children = undefined,
        ...restProps
    }: {
        class?: string;
        /** Heading text for the error summary (e.g. from errorSummaryMessages(pack)). */
        title: string;
        /** Single error message string. */
        message?: string;
        /** List of error strings or field-linked `{ text, href }` items. */
        errors?: readonly ErrorNoticeItem[];
        /** Optional custom body (rendered after any message/errors). */
        children?: Snippet;
        [key: string]: unknown;
    } = $props();

    const items = $derived<readonly { text: string; href?: string }[]>([
        ...(message ? [{ text: message }] : []),
        ...(errors ?? [])
            .map((item) => (typeof item === "string" ? { text: item } : item))
            .filter((item) => item.text.trim() !== ""),
    ]);

    const visible = $derived(items.length > 0 || Boolean(children));

    let summary: { focus: HTMLElement["focus"] } | undefined = $state();

    /** Move keyboard and screen-reader focus to the error summary after a failed submit. */
    export function focus(options?: Parameters<HTMLElement["focus"]>[0]) {
        summary?.focus(options);
    }
</script>

{#if visible}
    <ErrorSummary
        bind:this={summary}
        class={["error-notice", className]}
        {title}
        {...restProps}
    >
        {#if items.length === 1 && !items[0].href && !children}
            <p class="field-error">{items[0].text}</p>
        {:else if items.length > 0}
            <ul class="error-notice-list">
                {#each items as item, index (index)}
                    <li>
                        {#if item.href}
                            <a href={item.href}>{item.text}</a>
                        {:else}
                            <span class="field-error">{item.text}</span>
                        {/if}
                    </li>
                {/each}
            </ul>
        {/if}
        {@render children?.()}
    </ErrorSummary>
{/if}
