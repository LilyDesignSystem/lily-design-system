<script lang="ts">
    // A roadmap's product details, as the Roadmaps staff editor needs them. Done stages a patch and never writes;
    // saving is a separate, confirmed action elsewhere.
    import RecordEditor from "../RecordEditor.svelte";
    import RecordEditorDialog from "../RecordEditorDialog.svelte";
    import {
        createRecordDraft,
        itemsOf,
        localToday,
        maxCodePoints,
        maxItemCodePoints,
        notAfterToday,
        required,
        valueOf,
        type RecordDraft,
        type RecordField,
    } from "../record-draft.js";

    type Key =
        | "shortName"
        | "title"
        | "statusLabel"
        | "vision"
        | "family"
        | "organisations"
        | "tags"
        | "lastUpdated";

    const fields: RecordField<Key>[] = [
        {
            key: "shortName",
            kind: "fixed",
            label: "Short name",
            hint: "Part of the public address; it cannot change.",
        },
        {
            key: "title",
            kind: "text",
            label: "Product name",
            validate: [
                required("Enter a product name"),
                maxCodePoints(80, "Use 80 characters or fewer"),
            ],
        },
        { key: "statusLabel", kind: "text", label: "Status" },
        { key: "vision", kind: "paragraph", label: "Vision", attributes: { rows: 5 } },
        {
            key: "family",
            kind: "choice",
            label: "Family",
            options: [
                { value: "", label: "No family" },
                { value: "clinical", label: "Clinical systems" },
                { value: "data", label: "Data and analytics" },
            ],
            unlistedLabel: (id) => `A family no longer listed (${id})`,
        },
        {
            key: "organisations",
            kind: "set",
            label: "Organisations",
            options: [
                { value: "aneurin-bevan", label: "Aneurin Bevan" },
                { value: "betsi-cadwaladr", label: "Betsi Cadwaladr" },
                { value: "cardiff-and-vale", label: "Cardiff and Vale" },
            ],
        },
        {
            key: "tags",
            kind: "list",
            label: "Tags",
            validate: maxItemCodePoints(30, "Use 30 characters or fewer for each tag"),
        },
        {
            key: "lastUpdated",
            kind: "date",
            label: "Last updated",
            badInputMessage: "Enter a real date",
            validate: notAfterToday(localToday, "The date cannot be in the future"),
        },
    ];

    const roadmap = {
        shortName: "eprs",
        title: "Electronic patient records",
        statusLabel: "Beta",
        vision: "One record, wherever the patient is seen.",
        family: "retired-family",
        organisations: "cardiff-and-vale",
        tags: "records\nwales",
        lastUpdated: "2026-11-30",
    };

    let open = $state(false);
    let draft: RecordDraft<Key> | undefined = $state();
    let staged = $state("");

    function edit() {
        draft = createRecordDraft(fields, roadmap);
        open = true;
    }
</script>

<button
    type="button"
    onclick={edit}>Edit product details</button
>
<output>{staged}</output>

<RecordEditorDialog
    bind:open
    heading="Product details"
    closeLabel="Close"
    placement="side"
    onrequestclose={() => (open = false)}
>
    {#if draft}
        <RecordEditor
            {draft}
            label="Product details"
            confirmLabel="Done"
            cancelLabel="Cancel"
            onconfirm={({ patch }) => {
                staged = Object.keys(patch).length ? JSON.stringify(patch) : "";
                open = false;
            }}
            oncancel={() => (open = false)}
        >
            {#snippet custom({ value, change, id, describedBy, invalid })}
                <!-- Tags, one per line, kept in order. A real tag control would go here. -->
                <textarea
                    {id}
                    aria-describedby={describedBy}
                    aria-invalid={invalid ? "true" : undefined}
                    value={itemsOf(value).join("\n")}
                    oninput={(event) => change(valueOf(itemsOf(event.currentTarget.value)))}
                ></textarea>
            {/snippet}
        </RecordEditor>
    {/if}
</RecordEditorDialog>
