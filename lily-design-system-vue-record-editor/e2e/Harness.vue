<script setup lang="ts">
import { ref, shallowRef } from "vue";
import RecordEditor from "../RecordEditor.vue";
import RecordEditorDialog from "../RecordEditorDialog.vue";
import { createRecordDraft } from "../record-draft";
import {
    harnessFields,
    VALUES,
} from "../../lily-design-system-svelte-record-editor/e2e/harness-fields";

let today = "2026-12-14";
const fields = harnessFields(() => today);
const open = ref(false);
const busy = ref(false);
const placement = ref<"center" | "side">("center");
const draft = shallowRef(createRecordDraft(fields, VALUES));
const log = ref<string[]>([]);
const removeOpener = ref(false);

function start() {
    draft.value = createRecordDraft(fields, VALUES);
    open.value = true;
}
function requestClose(reason: "escape" | "close") {
    log.value.push(`request:${reason}`);
    open.value = false;
}
function confirmed(patch: object) {
    log.value.push(`done:${JSON.stringify(patch)}`);
    open.value = false;
}
function nestedKey(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    log.value.push("nested-escape");
}
const setToday = (change: (value: string) => void) => change(today);
const midnight = () => {
    today = "2026-12-15";
};
const fallback = () => document.getElementById("fallback");
</script>

<template>
    <main>
        <h1
            id="fallback"
            tabindex="-1"
        >
            Roadmap
        </h1>
        <button
            v-if="!removeOpener"
            id="opener"
            type="button"
            @click="start"
        >
            Edit
        </button>
        <button
            id="outside"
            type="button"
            @click="log.push('outside')"
        >
            Outside
        </button>
        <output id="log">{{ log.join(",") }}</output>
        <RecordEditorDialog
            :open="open"
            heading="Edit roadmap"
            close-label="Close"
            :placement="placement"
            :busy="busy"
            :return-focus="fallback"
            @request-close="requestClose"
        >
            <RecordEditor
                :draft="draft"
                label="Roadmap details"
                confirm-label="Done"
                cancel-label="Cancel"
                :busy="busy"
                error-prefix="Gwall:"
                @confirm="confirmed($event.patch)"
                @cancel="requestClose('close')"
            >
                <template #adjacent="{ field, change }">
                    <button
                        v-if="field.key === 'when'"
                        id="today"
                        type="button"
                        @click="setToday(change)"
                    >
                        Today
                    </button>
                </template>
                <input
                    id="nested"
                    aria-label="Nested widget"
                    @keydown="nestedKey"
                />
            </RecordEditor>
            <p>
                <button
                    id="busy"
                    type="button"
                    @click="busy = !busy"
                >
                    Toggle busy
                </button>
                <button
                    id="restart"
                    type="button"
                    @click="draft.cancel()"
                >
                    Start again
                </button>
                <button
                    id="side"
                    type="button"
                    @click="placement = placement === 'side' ? 'center' : 'side'"
                >
                    Switch width
                </button>
                <button
                    id="midnight"
                    type="button"
                    @click="midnight"
                >
                    Midnight
                </button>
                <button
                    id="drop-opener"
                    type="button"
                    @click="removeOpener = true"
                >
                    Remove opener
                </button>
            </p>
        </RecordEditorDialog>
    </main>
</template>
