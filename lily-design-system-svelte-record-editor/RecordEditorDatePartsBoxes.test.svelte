<script lang="ts">
    // Test harness: three text boxes with state of their own, as date-field has (P86-T6).
    let { id, label, change }: { id: string; label: string; change: (value: string) => void } =
        $props();
    const parts = $state({ day: "", month: "", year: "" });
    const names = ["day", "month", "year"] as const;
</script>

<fieldset>
    <legend>{label}</legend>
    {#each names as part (part)}
        <label for={`${id}-${part}`}>{part}</label>
        <input
            id={`${id}-${part}`}
            bind:value={parts[part]}
            oninput={() =>
                change(
                    names.every((name) => parts[name])
                        ? `${parts.year}-${parts.month}-${parts.day}`
                        : "",
                )}
        />
    {/each}
</fieldset>
