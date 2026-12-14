<script setup lang="ts">
// A roadmap's product details, as the Roadmaps staff editor needs them. Done stages a patch and never writes;
// saving is a separate, confirmed action elsewhere.
import { ref, shallowRef } from "vue";
import RecordEditor from "../RecordEditor.vue";
import RecordEditorDialog from "../RecordEditorDialog.vue";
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

const open = ref(false);
const draft = shallowRef<RecordDraft<Key>>();
const staged = ref("");

function edit() {
    draft.value = createRecordDraft(fields, roadmap);
    open.value = true;
}

function done({ patch }: { patch: Record<string, string> }) {
    staged.value = Object.keys(patch).length ? JSON.stringify(patch) : "";
    open.value = false;
}
</script>

<template>
    <button
        type="button"
        @click="edit"
    >
        Edit product details
    </button>
    <output>{{ staged }}</output>

    <RecordEditorDialog
        v-model:open="open"
        heading="Product details"
        close-label="Close"
        placement="side"
        @request-close="open = false"
    >
        <RecordEditor
            v-if="draft"
            :draft="draft"
            label="Product details"
            confirm-label="Done"
            cancel-label="Cancel"
            @confirm="done"
            @cancel="open = false"
        >
            <template #custom="{ value, change, id, describedBy, invalid }">
                <!-- Tags, one per line, kept in order. A real tag control would go here. -->
                <textarea
                    :id="id"
                    :aria-describedby="describedBy"
                    :aria-invalid="invalid ? 'true' : undefined"
                    :value="itemsOf(value).join('\n')"
                    @input="change(valueOf(itemsOf(($event.target as HTMLTextAreaElement).value)))"
                ></textarea>
            </template>
        </RecordEditor>
    </RecordEditorDialog>
</template>
