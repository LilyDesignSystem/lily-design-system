// A roadmap's product details, as the Roadmaps staff editor needs them. Done stages a patch and never writes;
// saving is a separate, confirmed action elsewhere.
//
// mountRoadmap(root) builds the page inside root: a button that opens the editor in a side panel, and an <output>
// that shows the staged patch. In a page, import it through a bundler, or build it beside dist/.
import "../index.js";
import type { RecordEditor } from "../record-editor.js";
import type { RecordEditorDialog } from "../record-editor-dialog.js";
import {
    createRecordDraft,
    itemsOf,
    localToday,
    maxCodePoints,
    maxItemCodePoints,
    notAfterToday,
    required,
    valueOf,
    type RecordDraftResult,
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

export function mountRoadmap(root: HTMLElement): void {
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit product details";
    const staged = document.createElement("output");

    const dialog = document.createElement("lily-record-editor-dialog") as RecordEditorDialog;
    dialog.setAttribute("heading", "Product details");
    dialog.setAttribute("close-label", "Close");
    dialog.setAttribute("placement", "side");
    dialog.addEventListener("requestclose", () => (dialog.open = false));

    const editor = document.createElement("lily-record-editor") as RecordEditor<Key>;
    editor.setAttribute("label", "Product details");
    editor.setAttribute("confirm-label", "Done");
    editor.setAttribute("cancel-label", "Cancel");
    // Tags, one per line, kept in order. A real tag control would go here.
    editor.renderCustom = (field) => {
        const area = document.createElement("textarea");
        area.id = field.id;
        area.value = itemsOf(field.value).join("\n");
        area.addEventListener("input", () => field.change(valueOf(itemsOf(area.value))));
        return {
            node: area,
            update: (next) => {
                if (valueOf(itemsOf(area.value)) !== next.value)
                    area.value = itemsOf(next.value).join("\n");
                if (next.describedBy) area.setAttribute("aria-describedby", next.describedBy);
                else area.removeAttribute("aria-describedby");
                if (next.invalid) area.setAttribute("aria-invalid", "true");
                else area.removeAttribute("aria-invalid");
            },
        };
    };
    editor.addEventListener("recordconfirm", (event) => {
        const { patch } = (event as CustomEvent<Extract<RecordDraftResult<Key>, { kind: "done" }>>)
            .detail;
        staged.textContent = Object.keys(patch).length ? JSON.stringify(patch) : "";
        dialog.open = false;
    });
    editor.addEventListener("recordcancel", () => (dialog.open = false));
    dialog.append(editor);

    edit.addEventListener("click", () => {
        // A fresh draft on an explicit open only; a refresh of the roadmap never replaces it.
        editor.draft = createRecordDraft(fields, roadmap);
        dialog.open = true;
    });
    root.append(edit, staged, dialog);
}
