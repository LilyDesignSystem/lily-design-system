<script lang="ts">
    import RecordEditor from "../RecordEditor.svelte";
    import RecordEditorDialog from "../RecordEditorDialog.svelte";
    import { createRecordDraft, required, type RecordDraft } from "../record-draft.js";

    type Key = "title" | "status";
    const fields = [
        {
            key: "title" as const,
            kind: "text" as const,
            label: "Title",
            validate: required<Key>("Enter a title"),
        },
        { key: "status" as const, kind: "text" as const, label: "Status" },
    ];

    let open = $state(false);
    let busy = $state(false);
    let placement: "center" | "side" = $state("center");
    let draft: RecordDraft<Key> = $state(
        createRecordDraft(fields, { title: "Records", status: "Beta" }),
    );
    let log: string[] = $state([]);
    let removeOpener = $state(false);

    function start() {
        // A fresh draft on an explicit open only.
        draft = createRecordDraft(fields, { title: "Records", status: "Beta" });
        open = true;
    }
    function requestClose(reason: "escape" | "close") {
        log = [...log, `request:${reason}`];
        open = false;
    }
</script>

<main>
    <h1
        id="fallback"
        tabindex="-1"
    >
        Roadmap
    </h1>
    {#if !removeOpener}
        <button
            id="opener"
            type="button"
            onclick={start}>Edit</button
        >
    {/if}
    <button
        id="outside"
        type="button"
        onclick={() => (log = [...log, "outside"])}>Outside</button
    >
    <output id="log">{log.join(",")}</output>

    <RecordEditorDialog
        bind:open
        heading="Edit roadmap"
        closeLabel="Close"
        {placement}
        {busy}
        onrequestclose={requestClose}
        returnFocus={() => document.getElementById("fallback")}
    >
        <RecordEditor
            {draft}
            label="Roadmap details"
            confirmLabel="Done"
            cancelLabel="Cancel"
            {busy}
            onconfirm={(result) => {
                log = [...log, `done:${JSON.stringify(result.patch)}`];
                open = false;
            }}
            oncancel={() => requestClose("close")}
        >
            <!-- A nested widget that owns its Escape: it handles it first. -->
            <input
                id="nested"
                aria-label="Nested widget"
                onkeydown={(event) => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        log = [...log, "nested-escape"];
                    }
                }}
            />
        </RecordEditor>
        <p>
            <button
                id="busy"
                type="button"
                onclick={() => (busy = !busy)}>Toggle busy</button
            >
            <button
                id="side"
                type="button"
                onclick={() => (placement = placement === "side" ? "center" : "side")}
                >Switch width</button
            >
            <button
                id="drop-opener"
                type="button"
                onclick={() => (removeOpener = true)}>Remove opener</button
            >
        </p>
    </RecordEditorDialog>
</main>
