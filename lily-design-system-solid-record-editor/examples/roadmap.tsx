// A roadmap's product details, as the Roadmaps staff editor needs them. Done stages a patch and never writes;
// saving is a separate, confirmed action elsewhere.
import { createSignal } from "solid-js";
import { RecordEditor } from "../RecordEditor";
import { RecordEditorDialog } from "../RecordEditorDialog";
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
} from "../record-draft";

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

export default function Roadmap() {
    const [open, setOpen] = createSignal(false);
    const [draft, setDraft] = createSignal<RecordDraft<Key>>();
    const [staged, setStaged] = createSignal("");

    function edit() {
        setDraft(() => createRecordDraft(fields, roadmap));
        setOpen(true);
    }

    return (
        <>
            <button
                type="button"
                onClick={edit}
            >
                Edit product details
            </button>
            <output>{staged()}</output>

            <RecordEditorDialog
                open={open()}
                heading="Product details"
                closeLabel="Close"
                placement="side"
                onRequestClose={() => setOpen(false)}
            >
                {draft() && (
                    <RecordEditor
                        draft={draft()!}
                        label="Product details"
                        confirmLabel="Done"
                        cancelLabel="Cancel"
                        onConfirm={({ patch }) => {
                            setStaged(Object.keys(patch).length ? JSON.stringify(patch) : "");
                            setOpen(false);
                        }}
                        onCancel={() => setOpen(false)}
                        renderCustom={({ value, change, id, describedBy, invalid }) => (
                            // Tags, one per line, kept in order. A real tag control would go here.
                            <textarea
                                id={id}
                                aria-describedby={describedBy}
                                aria-invalid={invalid ? "true" : undefined}
                                value={itemsOf(value).join("\n")}
                                defaultValue={itemsOf(value).join("\n")}
                                onInput={(event) =>
                                    change(valueOf(itemsOf(event.currentTarget.value)))
                                }
                            />
                        )}
                    />
                )}
            </RecordEditorDialog>
        </>
    );
}
