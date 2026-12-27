<script setup lang="ts">
import { useId } from "vue";
import { modalDialogRef, popupTakesEscape } from "./dialog";
import type { FocusTarget } from "./dialog-options";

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
//   headingLevel — 1 to 6, optional. Renders the title as a heading of this level, not a paragraph.
//   dismissible — boolean, default true. When false, Escape does not close it: the decision needs one of its buttons.
//   initialFocus — element or function, optional. Where focus goes on opening, instead of the first focusable element.
//   returnFocus — element or function, optional. Where focus goes on closing, instead of the element that opened it.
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

// The caller's attributes are placed by hand, so their aria-describedby is added to the component's, not put in its place.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** The dialog title for the heading and aria-labelledby */
        title: string;
        /** The dialog description/message for aria-describedby */
        description?: string;
        /**
         * Render the title as a heading of this level (`<h2>` for 2) instead of a paragraph, where the page's outline should
         * include it. The class and id are the same either way (tasks.md P85-T16).
         */
        headingLevel?: 1 | 2 | 3 | 4 | 5 | 6;
        /** When false, Escape does not close it: for a decision that must be answered with one of its buttons. */
        dismissible?: boolean;
        /** Where focus goes on opening, instead of the first focusable element. */
        initialFocus?: FocusTarget;
        /** Where focus goes on closing, instead of the element that opened it. */
        returnFocus?: FocusTarget;
    }>(),
    {
        description: undefined,
        headingLevel: undefined,
        dismissible: true,
        initialFocus: undefined,
        returnFocus: undefined,
    },
);

const open = defineModel<boolean>("open", { default: false });

const uid = useId();
const titleId = `alert-dialog-title-${uid}`;
const descriptionId = `alert-dialog-description-${uid}`;

// A real modal (tasks.md P14-T4): showModal() makes the page behind inert and traps Tab; Escape fires `cancel`.
const dialogRef = modalDialogRef(undefined, () => props);

function oncancel(event: Event) {
    event.preventDefault();
    if (props.dismissible) open.value = false;
}

function onkeydown(event: KeyboardEvent) {
    // An open popup inside takes the first Escape (tasks.md P76-T4).
    if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !popupTakesEscape(event.currentTarget as Element)
    ) {
        event.preventDefault();
        if (props.dismissible) open.value = false;
    }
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
        aria-modal="true"
        @keydown="onkeydown"
        @cancel="oncancel"
        @close="(event: Event) => (event.currentTarget as Element).isConnected && (open = false)"
        v-bind="$attrs"
        :aria-describedby="
            [description ? descriptionId : undefined, $attrs['aria-describedby']]
                .filter(Boolean)
                .join(' ') || undefined
        "
    >
        <div class="alert-dialog-content">
            <component
                :is="headingLevel ? `h${headingLevel}` : 'p'"
                :id="titleId"
                class="alert-dialog-title"
            >
                <template v-if="headingLevel">{{ title }}</template>
                <strong v-else>{{ title }}</strong>
            </component>
            <p
                v-if="description"
                class="alert-dialog-description"
                :id="descriptionId"
            >
                {{ description }}
            </p>
            <slot />
        </div>
    </dialog>
</template>
