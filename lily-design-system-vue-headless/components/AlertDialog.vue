<script setup lang="ts">
import { useId } from "vue";
import { modalDialogRef } from "./dialog";

// AlertDialog component
//
// A headless modal alert dialog for critical interactions that require user
// acknowledgment before continuing. Uses the native HTML <dialog> element
// with the ARIA alertdialog role. Distinguished from regular Dialog by the
// alertdialog role, which signals to assistive technologies that the content
// requires immediate attention.
//
// Common uses: confirming irreversible actions ("Delete this item?"),
// warning about unsaved changes, or displaying critical error messages.
//
// Props:
//   className — string, optional. CSS class name.
//   open        — boolean, default false, bindable. Whether the dialog is visible.
//   title       — string, required. Dialog heading, referenced by aria-labelledby.
//   description — string, optional. Dialog message, referenced by aria-describedby.
//   children    — Snippet, required. Action buttons and additional content.
//   ...restProps — additional HTML attributes spread onto <dialog>.
//
// Syntax:
//   <AlertDialog v-model:open title="Confirm" description="Are you sure?">
//     <button>Yes</button>
//     <button>No</button>
//   </AlertDialog>
//
// Examples:
//   <!-- Confirmation dialog with description -->
//   <AlertDialog v-model:open="showDialog" title="Confirm Deletion"
//     description="This action cannot be undone.">
//     <button @click="handleConfirm">Yes, delete</button>
//     <button @click="handleCancel">Cancel</button>
//   </AlertDialog>
//
//   <!-- Simple acknowledgment dialog -->
//   <AlertDialog v-model:open="showAlert" title="Session Expired">
//     <button @click="() => showAlert = false">OK</button>
//   </AlertDialog>
//
// Keyboard:
//   - Escape: closes the dialog (showModal(): the browser fires cancel; the component sets open to false)
//   - Tab: stays inside the dialog (the browser traps it while the dialog is modal)
//
// Accessibility:
//   - role="alertdialog" signals critical content requiring acknowledgment
//   - aria-modal="true" indicates modal behavior to assistive technologies
//   - aria-labelledby references the title element
//   - aria-describedby references the description element (when present)
//   - Conditionally rendered with v-if="open" to remove from DOM when closed
//
// Internationalization:
//   - Title and description come through props
//   - Action buttons come through default slot
//   - No hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - The open prop must use defineModel() for two-way binding
//   - Do not use heading elements; use <p><strong> for the title
//   - Distinct from Dialog: use AlertDialog only for critical messages
//
// References:
//   - WAI-ARIA alertdialog role: https://www.w3.org/TR/wai-aria-1.2/#alertdialog
//   - WAI-ARIA Alert and Message Dialogs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alertdialog/

withDefaults(
    defineProps<{
        /** The dialog title for the heading and aria-labelledby */
        title: string;
        /** The dialog description/message for aria-describedby */
        description?: string;
    }>(),
    {
        description: undefined,
    },
);

const open = defineModel<boolean>("open", { default: false });

const uid = useId();
const titleId = `alert-dialog-title-${uid}`;
const descriptionId = `alert-dialog-description-${uid}`;

// A real modal (tasks.md P14-T4): showModal() makes the page behind inert and traps Tab; Escape fires `cancel`.
const dialogRef = modalDialogRef();

function oncancel(event: Event) {
    event.preventDefault();
    open.value = false;
}
</script>

<template>
    <!-- AlertDialog.vue -->
    <dialog
        v-if="open"
        :ref="dialogRef"
        class="alert-dialog"
        role="alertdialog"
        :aria-labelledby="titleId"
        :aria-describedby="description ? descriptionId : undefined"
        aria-modal="true"
        @cancel="oncancel"
        @close="(event: Event) => (event.currentTarget as Element).isConnected && (open = false)"
    >
        <div>
            <p :id="titleId">
                <strong>{{ title }}</strong>
            </p>
            <p
                v-if="description"
                :id="descriptionId"
            >
                {{ description }}
            </p>
            <slot />
        </div>
    </dialog>
</template>
