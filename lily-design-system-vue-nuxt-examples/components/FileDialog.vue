<script setup lang="ts">
import { useAttrs } from "vue";
import { modalDialogRef, popupTakesEscape } from "./dialog";
import { warnMissingName } from "./dev-warning";
// FileDialog component
//
// A modal dialog for file-related operations such as opening, saving, or
// managing files. Renders a native <dialog> element conditionally based on
// the open state, with accessible labeling and Escape key dismissal. Useful
// in file managers, document editors, and content management systems where
// the consumer provides file lists, action buttons, and navigation as children.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the dialog.
//   open — boolean, default false. Whether the dialog is visible; bindable.
//   default slot. Dialog content.
//   ...restProps — additional HTML attributes spread onto the <dialog> element.
//
// Syntax:
//   <FileDialog label="Open file" v-model:open>Content</FileDialog>
//
// Examples:
//   <!-- File open dialog -->
//   <FileDialog label="Open file" v-model:open>
//     <ul>
//       <li>document.txt</li>
//       <li>image.png</li>
//     </ul>
//     <button @click="() => open = false">Cancel</button>
//   </FileDialog>
//
// Keyboard:
//   - Escape: closes the dialog by setting open to false
//
// Accessibility:
//   - aria-label provides the accessible name
//   - Native <dialog> element provides implicit role="dialog"
//   - tabindex="-1" allows programmatic focus management
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Dialog removed from DOM when open is false
//   - Uses defineModel() on open for two-way state binding
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
//   - MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
const props = defineProps<{
    label: string;
}>();

warnMissingName("FileDialog", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const open = defineModel<boolean>("open", { default: false });

// A real modal (tasks.md P14-T4): showModal() makes the page behind inert and traps Tab; Escape fires `cancel`.
const dialogRef = modalDialogRef();

function oncancel(event: Event) {
    event.preventDefault();
    open.value = false;
}

function onkeydown(event: KeyboardEvent) {
    if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !popupTakesEscape(event.currentTarget as Element)
    ) {
        event.preventDefault();
        open.value = false;
    }
}
</script>

<template>
    <!-- FileDialog.vue -->
    <dialog
        v-if="open"
        :ref="dialogRef"
        class="file-dialog"
        tabindex="-1"
        :aria-label="label"
        aria-modal="true"
        @keydown="onkeydown"
        @cancel="oncancel"
        @close="(event: Event) => (event.currentTarget as Element).isConnected && (open = false)"
    >
        <slot />
    </dialog>
</template>
