<script setup lang="ts">
// TimeoutDialog component
//
// A modal dialog warning users before session timeout (ported from the Svelte reference, tasks.md P14-T4). The
// <dialog> is always rendered and shown while `open`: as a real modal with showModal() (top layer, inert page, Tab
// trapped) where the browser has it, else with the open attribute. Focus returns to the opener when it closes.
//
// Props:
//   label — string, optional. Accessible name via aria-label.
//   open — boolean, default false. Whether the dialog is shown; v-model:open. Back to false when the dialog closes
//     itself (Escape, a <form method="dialog">), so the next warning opens it again.
//   dismissible — boolean, default true. When false, Escape does not close it, so the session is extended or ended
//     with one of its buttons.
//   default slot — the warning and its actions, supplied by the consumer.
//
// Accessibility: role="alertdialog" (the warning needs the user's response).
// Internationalization: no hardcoded strings; the label and content are the consumer's.
import { onBeforeUnmount, onMounted, ref, watch } from "vue";
import { hideDialog, popupTakesEscape, showDialog } from "./dialog";
import { noteReturn, returnPoint } from "./modal-return";

const props = withDefaults(
    defineProps<{
        label?: string;
        /** When false, Escape does not close it. */
        dismissible?: boolean;
    }>(),
    {
        label: undefined,
        dismissible: true,
    },
);

const open = defineModel<boolean>("open", { default: false });

const el = ref<HTMLDialogElement | null>(null);
let shown: HTMLDialogElement | null = null;
let opener: HTMLElement | null = null;

function sync(wanted: boolean): void {
    const node = el.value;
    if (wanted && node && !shown) {
        const from = document.activeElement as HTMLElement | null;
        opener = from;
        noteReturn(node, () => from);
        shown = node;
        showDialog(node);
    } else if (!wanted && shown) {
        // Also after the browser closed it itself: it leaves the modal stack here.
        const active = document.activeElement;
        const lost = !active || active === document.body || shown.contains(active);
        hideDialog(shown);
        shown = null;
        const target = lost ? returnPoint(opener) : null;
        if (target && target !== document.body) target.focus();
        opener = null;
    }
}

onMounted(() => sync(open.value));
watch(open, sync, { flush: "post" });
onBeforeUnmount(() => sync(false));

// An open popup inside takes the first Escape (tasks.md P76-T4); without dismissible, Escape does nothing.
function oncancel(event: Event) {
    if (!props.dismissible || popupTakesEscape(event.currentTarget as Element))
        event.preventDefault();
}

// Before, Escape closed the dialog and the app was not told, so a later warning, which set open true again, never
// showed (tasks.md P86-T3). The close event comes late: a warning shown again meanwhile stays shown.
function onclose(event: Event) {
    if (!(event.currentTarget as HTMLDialogElement).open) open.value = false;
}
</script>

<template>
    <!-- TimeoutDialog.vue -->
    <dialog
        ref="el"
        class="timeout-dialog"
        role="alertdialog"
        aria-modal="true"
        :aria-label="label || undefined"
        @cancel="oncancel"
        @close="onclose"
    >
        <slot />
    </dialog>
</template>
