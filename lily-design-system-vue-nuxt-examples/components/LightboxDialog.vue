<script setup lang="ts">
// LightboxDialog component (Vue)
//
// A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for
// a gallery. While open it renders a native <dialog> opened with showModal() by this catalog's modal dialog helper, so
// the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only
// report: the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in
// right-to-left. See components/lightbox-dialog/AGENTS.md.

import { useAttrs } from "vue";
import { modalDialogRef } from "./dialog";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** The dialog's name. */
        label: string;
        /** The close button's text. */
        closeLabel: string;
        /** A previous button with this text. */
        previousLabel?: string;
        /** A next button with this text. */
        nextLabel?: string;
    }>(),
    { previousLabel: undefined, nextLabel: undefined },
);
/** The dialog is open (v-model:open). */
const open = defineModel<boolean>("open", { default: false });
const emit = defineEmits<{ (event: "previous"): void; (event: "next"): void }>();

warnMissingName(
    "LightboxDialog",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

// A real modal, by this catalog's one open-and-focus helper (dialog.ts; tasks.md P50-T31).
const setDialog = modalDialogRef();

function onkeydown(event: KeyboardEvent) {
    if (event.defaultPrevented) return;
    if (event.key === "Escape") {
        event.preventDefault();
        open.value = false;
        return;
    }
    // Alt, Ctrl and Meta arrows are the browser's (tasks.md P69-T2).
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
    const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
    const forward = (event.key === "ArrowRight") !== rtl;
    if (forward && props.nextLabel) {
        event.preventDefault();
        (() => emit("next"))?.();
    } else if (!forward && props.previousLabel) {
        event.preventDefault();
        (() => emit("previous"))?.();
    }
}
function oncancel(event: Event) {
    event.preventDefault();
    open.value = false;
}
// A dialog already taken out of the page closes late; ignore it (tasks.md P85-T20).
function onclose(event: Event) {
    if ((event.currentTarget as Element).isConnected) open.value = false;
}
</script>

<template>
    <!-- LightboxDialog.vue -->
    <dialog
        v-if="open"
        :ref="setDialog"
        class="lightbox-dialog"
        :aria-label="props.label"
        aria-modal="true"
        tabindex="-1"
        @keydown="onkeydown"
        @cancel="oncancel"
        @close="onclose"
    >
        <button
            type="button"
            class="lightbox-dialog-close"
            @click="open = false"
        >
            {{ props.closeLabel }}
        </button>
        <figure class="lightbox-dialog-figure">
            <slot />
            <figcaption
                v-if="$slots.caption"
                class="lightbox-dialog-caption"
            >
                <slot name="caption" />
            </figcaption>
        </figure>
        <button
            v-if="props.previousLabel"
            type="button"
            class="lightbox-dialog-previous"
            @click="emit('previous')"
        >
            {{ props.previousLabel }}
        </button>
        <button
            v-if="props.nextLabel"
            type="button"
            class="lightbox-dialog-next"
            @click="emit('next')"
        >
            {{ props.nextLabel }}
        </button>
    </dialog>
</template>
