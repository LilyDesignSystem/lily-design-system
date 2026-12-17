<script setup lang="ts">
import { useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";
// InlineEditForm component
//
// An inline edit form that wraps inline editing functionality in a <form> element,
// providing submit and cancel semantics with keyboard support. The form is only
// rendered when the editing prop is true. Useful for editing records in place,
// such as updating profiles, renaming items, or modifying settings.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the form.
//   editing — boolean, default false. Whether the form is in edit mode; bindable.
//   onsubmit — (event: SubmitEvent) => void, default undefined. Callback when the form is submitted.
//   oncancel — () => void, default undefined. Callback when editing is cancelled.
//   closeOnSubmit — boolean, default true. With false, a submit leaves the form open and the caller decides when to
//     close it: inline creation keeps it open for a fresh draft, and a rejected value keeps what was typed.
//   default slot. Form content (inputs, buttons, etc.).
//   ...restProps — additional HTML attributes spread onto the <form> element.
//
// Events:
//   cancel — emitted on Escape, with the oncancel callback, so @cancel and :oncancel both work.
//
// Syntax:
//   <InlineEditForm label="Edit profile" v-model:editing="editing" :onsubmit="save">
//     <input name="name" />
//     <button type="submit">Save</button>
//   </InlineEditForm>
//
// Examples:
//   <!-- Basic inline edit form -->
//   <InlineEditForm label="Edit profile" v-model:editing="editing" :onsubmit="save">
//     <input name="name" v-model="name" />
//     <button type="submit">Save</button>
//   </InlineEditForm>
//
//   <!-- With cancel callback and cancel button -->
//   <InlineEditForm label="Rename item" v-model:editing="editing" :onsubmit="rename" @cancel="revert">
//     <input name="title" v-model="title" />
//     <button type="submit">OK</button>
//     <button type="button" @click="editing = false">Cancel</button>
//   </InlineEditForm>
//
// Keyboard:
//   - Enter: submits the form (native behavior), exits edit mode, calls onsubmit
//   - Escape: cancels editing, exits edit mode, calls oncancel
//
// Accessibility:
//   - aria-label provides the accessible name for the form
//   - tabindex="-1" allows programmatic focus management
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//   - All button and input labels come from consumer-provided children
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Form is removed from DOM when editing is false
//   - Uses defineModel() on editing for two-way state binding
//   - Calls event.preventDefault() on submit for consumer-controlled save logic
//
// References:
//   - WAI-ARIA Form Role: https://www.w3.org/WAI/ARIA/apd/roles/form/

const props = withDefaults(
    defineProps<{
        /** Accessible name for the form. */
        label: string;
        /** Callback when the form is submitted. */
        onsubmit?: (event: SubmitEvent) => void;
        /** Callback when editing is cancelled. */
        oncancel?: () => void;
        /**
         * Whether a submit leaves edit mode (default). With false the form stays open and `editing` is the caller's to
         * change: inline creation starts a fresh draft in the same field, and a value the caller rejects stays as typed
         * (tasks.md P96-T16).
         */
        closeOnSubmit?: boolean;
    }>(),
    { onsubmit: undefined, oncancel: undefined, closeOnSubmit: true },
);

warnMissingName(
    "InlineEditForm",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ cancel: [] }>();

const editing = defineModel<boolean>("editing", { default: false });

function handleSubmit(event: SubmitEvent) {
    event.preventDefault();
    if (props.closeOnSubmit) editing.value = false;
    props.onsubmit?.(event);
}

function handleKeydown(event: KeyboardEvent) {
    if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        editing.value = false;
        props.oncancel?.();
        emit("cancel");
    }
}
</script>

<template>
    <!-- InlineEditForm.vue -->
    <form
        v-if="editing"
        class="inline-edit-form"
        :aria-label="label"
        tabindex="-1"
        @submit="handleSubmit"
        @keydown="handleKeydown"
    >
        <slot />
    </form>
</template>
