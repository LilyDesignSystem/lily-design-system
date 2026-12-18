<script setup lang="ts">
// RecordEditorDialog — the surface a record editor opens in: a modal <dialog>, centred or as a side panel.
//
// It holds no state of the record. It shows the heading, a close button, the body (usually a RecordEditor) and
// optional actions, and it never closes itself: Escape and the close button emit request-close with a reason, and
// the caller decides (drop the unsent typing, ask first, or refuse while a write is in flight). Switching
// `placement` keeps the same DOM, so the draft and the focus survive a change of width.
//
// Props:
//   open — boolean, v-model:open, default false. true calls showModal(); false closes and returns focus.
//   heading — string, REQUIRED. The dialog's visible heading and accessible name.
//   headingLevel — 2 | 3 | 4 | 5 | 6, default 2.
//   closeLabel — string, REQUIRED. Accessible name of the close button.
//   placement — "center" | "side", default "center". Reflected as data-placement for the consumer's CSS.
//   busy — boolean, default false. While true, Escape and the close button do nothing (a write is in flight);
//     aria-busy is set and the close button is aria-disabled, so focus stays where it is.
//   opener — HTMLElement | null. Where focus returns on close. Default: the element focused when it opened.
//   returnFocus — () => HTMLElement | null | undefined. Where focus goes when the opener is gone (the item was
//     removed): a heading, a list.
//
// Events: request-close — (reason: "escape" | "close"). The caller sets open to false to close.
// Slots: default (REQUIRED, the body), actions (a footer), close-icon (replaces the bundled icon).
// Attributes (class, id, data-*) fall through onto the <dialog>.
//
// Focus: on open, the element with autofocus, else the body's first control (a radio group's checked radio). A
// body that overflows is itself a tab stop, role="region" named by the heading, with data-scrollable.
//
// Native platform: a real <dialog> with showModal(), so the page behind is inert and Tab stays inside. Outside
// clicks do nothing (no light dismiss). A nested widget that handles Escape and calls preventDefault() keeps the
// dialog from seeing it.

import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from "vue";
import { firstField, watchScrollingBody } from "./dialog-body";

const props = withDefaults(
    defineProps<{
        open?: boolean;
        heading: string;
        headingLevel?: 2 | 3 | 4 | 5 | 6;
        closeLabel: string;
        placement?: "center" | "side";
        busy?: boolean;
        opener?: HTMLElement | null;
        returnFocus?: () => HTMLElement | null | undefined;
    }>(),
    {
        open: false,
        headingLevel: 2,
        placement: "center",
        busy: false,
        opener: undefined,
        returnFocus: undefined,
    },
);

const emit = defineEmits<{
    "request-close": [reason: "escape" | "close"];
    "update:open": [open: boolean];
}>();

defineSlots<{
    default(): unknown;
    actions?(): unknown;
    "close-icon"?(): unknown;
}>();

const uid = useId();
const dialog = ref<HTMLDialogElement>();
let previous: HTMLElement | null = null;
let stopWatching = () => {};
onBeforeUnmount(() => stopWatching());

function sync() {
    const element = dialog.value;
    if (!element) return;
    if (props.open && !element.open) {
        // In Safari a clicked button does not take focus, so the active element can be <body>: no real opener, and
        // the returnFocus fallback is used instead.
        const active = document.activeElement;
        previous =
            props.opener ??
            (active instanceof HTMLElement && active !== document.body ? active : null);
        element.showModal();
        void focusInitial();
    } else if (!props.open && element.open) {
        element.close();
        stopWatching();
        const target = previous?.isConnected ? previous : props.returnFocus?.();
        previous = null;
        target?.focus();
    }
}
onMounted(sync);
watch(() => props.open, sync);

// The first field of the body, not the close button: the person opened the editor to type. An element with
// autofocus wins, as it does natively.
async function focusInitial() {
    await nextTick();
    // Closed, or gone, before the body was drawn.
    if (!dialog.value?.open) return;
    const body = dialog.value.querySelector<HTMLElement>(".record-editor-dialog-body")!;
    stopWatching();
    stopWatching = watchScrollingBody(body, `${uid}-heading`);
    firstField(dialog.value)?.focus();
}

function request(reason: "escape" | "close") {
    if (props.busy) return;
    emit("request-close", reason);
}

// Escape fires cancel; the dialog never closes itself. A nested widget that called preventDefault on its keydown
// has already kept cancel from firing.
function onCancel(event: Event) {
    event.preventDefault();
    request("escape");
}

// Some engines close a modal dialog on a second Escape even after cancel was prevented. Keep the open prop the
// source of truth: reopen until the caller says otherwise.
function onClose() {
    const element = dialog.value;
    if (props.open && element && !element.open) element.showModal();
}
</script>

<!-- RecordEditorDialog.vue -->
<template>
    <dialog
        ref="dialog"
        class="record-editor-dialog"
        :aria-labelledby="`${uid}-heading`"
        aria-modal="true"
        :aria-busy="busy ? 'true' : undefined"
        :data-placement="placement"
        @cancel="onCancel"
        @close="onClose"
    >
        <div class="record-editor-dialog-header">
            <component
                :is="`h${headingLevel}`"
                class="record-editor-dialog-heading"
                :id="`${uid}-heading`"
                >{{ heading }}</component
            >
            <button
                class="record-editor-dialog-close"
                type="button"
                :aria-label="closeLabel"
                :aria-disabled="busy ? 'true' : undefined"
                @click="request('close')"
            >
                <slot name="close-icon">
                    <svg
                        class="record-editor-dialog-close-icon"
                        viewBox="0 0 16 16"
                        width="1.05rem"
                        height="1.05rem"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="1.6"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                </slot>
            </button>
        </div>
        <div class="record-editor-dialog-body">
            <slot />
        </div>
        <div
            v-if="$slots.actions"
            class="record-editor-dialog-actions"
        >
            <slot name="actions" />
        </div>
    </dialog>
</template>
