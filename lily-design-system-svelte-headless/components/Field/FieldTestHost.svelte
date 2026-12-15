<script lang="ts">
    // Test host: a control that takes the ids Field passes to its children (P86-T3).
    import Field from "./Field.svelte";
    let { description = undefined, error = undefined }: { description?: string; error?: string } =
        $props();
</script>

<Field
    label="Email"
    {description}
    {error}
>
    {#snippet children(f)}
        <input
            id={f.id}
            aria-describedby={f.describedBy}
            aria-invalid={f.invalid || undefined}
        />
    {/snippet}
</Field>
