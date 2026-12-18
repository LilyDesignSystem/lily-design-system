<script lang="ts">
    import RecordEditor from "../RecordEditor.svelte";
    import RecordEditorDialog from "../RecordEditorDialog.svelte";
    import { createRecordDraft, required, type RecordDraft } from "../record-draft.js";

    type Key = "title" | "status" | "when" | "dose" | "agree" | "hours" | "start" | "end";
    // Not reactive state: only the editor's re-read on focus can bring a new value to the control.
    let today = "2026-12-14";
    const fields = [
        {
            key: "title" as const,
            kind: "text" as const,
            label: "Title",
            validate: required<Key>("Enter a title"),
        },
        { key: "status" as const, kind: "text" as const, label: "Status" },
        {
            key: "when" as const,
            kind: "date" as const,
            label: "When",
            attributes: { max: () => today },
            badInputMessage: "Enter a real date",
        },
        {
            key: "dose" as const,
            kind: "number" as const,
            label: "Dose",
            badInputMessage: "Enter a number",
        },
        { key: "agree" as const, kind: "checkbox" as const, label: "Agreed" },
        {
            key: "hours" as const,
            kind: "group" as const,
            label: "Opening hours",
            hint: "On weekdays",
            validate: (_value: string, { draft }: { draft: Readonly<Record<Key, string>> }) =>
                draft.start && draft.end && draft.end <= draft.start ? "Must end later" : undefined,
        },
        { key: "start" as const, kind: "time" as const, label: "From", partOf: "hours" as const },
        { key: "end" as const, kind: "time" as const, label: "To", partOf: "hours" as const },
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
            errorPrefix="Gwall:"
            onconfirm={(result) => {
                log = [...log, `done:${JSON.stringify(result.patch)}`];
                open = false;
            }}
            oncancel={() => requestClose("close")}
        >
            {#snippet adjacent({ field, change })}
                {#if field.key === "when"}
                    <button
                        id="today"
                        type="button"
                        onclick={() => change(today)}>Today</button
                    >
                {/if}
            {/snippet}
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
                id="restart"
                type="button"
                onclick={() => draft.cancel()}>Start again</button
            >
            <button
                id="side"
                type="button"
                onclick={() => (placement = placement === "side" ? "center" : "side")}
                >Switch width</button
            >
            <button
                id="midnight"
                type="button"
                onclick={() => (today = "2026-12-15")}>Midnight</button
            >
            <button
                id="drop-opener"
                type="button"
                onclick={() => (removeOpener = true)}>Remove opener</button
            >
        </p>
    </RecordEditorDialog>
</main>
