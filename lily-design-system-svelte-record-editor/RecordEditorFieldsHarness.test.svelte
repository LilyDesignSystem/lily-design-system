<script lang="ts">
    // Test harness: two RecordEditorFields on one draft inside the consumer's own form (tasks.md P86-T6).
    import RecordEditorFields from "./RecordEditorFields.svelte";
    import type { RecordDraft } from "./record-draft.js";

    let {
        draft,
        left,
        right,
        ondone = () => {},
    }: {
        draft: RecordDraft<string>;
        left: string[];
        right: string[];
        ondone?: (patch: Record<string, string | undefined>) => void;
    } = $props();

    let a: ReturnType<typeof RecordEditorFields<string>> | undefined = $state();
    let b: ReturnType<typeof RecordEditorFields<string>> | undefined = $state();

    function onsubmit(event: SubmitEvent) {
        event.preventDefault();
        const badInput = [...(a?.badInput() ?? []), ...(b?.badInput() ?? [])];
        const result = draft.confirm({ badInput });
        if (result.kind === "done") return ondone(result.patch);
        if (result.first === undefined) return;
        void a?.focusField(result.first);
        void b?.focusField(result.first);
    }
</script>

<form
    aria-label="Mine"
    {onsubmit}
>
    <RecordEditorFields
        bind:this={a}
        {draft}
        fields={left}
    />
    <RecordEditorFields
        bind:this={b}
        {draft}
        fields={right}
    />
    <button type="submit">Send</button>
</form>
