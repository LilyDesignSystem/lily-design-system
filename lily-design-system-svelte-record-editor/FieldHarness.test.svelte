<script lang="ts">
    // Test harness: the headless Field around a text input, with the editor's words (tasks.md P86-T10).
    import type { Component } from "svelte";

    let {
        Field,
        ...props
    }: {
        Field: Component<Record<string, unknown>>;
        as?: string;
        [prop: string]: unknown;
    } = $props();
</script>

<Field {...props}>
    {#snippet children(f: { id: string; describedBy?: string; invalid: boolean })}
        {#if props.as !== "fieldset"}
            <input
                id={f.id}
                aria-describedby={f.describedBy}
                aria-invalid={f.invalid || undefined}
            />
        {/if}
    {/snippet}
</Field>
