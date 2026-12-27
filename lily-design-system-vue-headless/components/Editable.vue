<script setup lang="ts">
// Editable component
//
// An inline-editable text component that toggles between a read-only display
// and an input field for editing. The root is a <div class="editable">; in
// display mode it holds a native <button type="button"> showing the value, in edit
// mode an <input type="text">. Enter confirms the edit and Escape cancels it;
// focus moves to the input on edit and back to the button on confirm or cancel.
//
// Props:
//   className — string, optional. CSS class name.
//   value — string, default "". Current text value; bindable.
//   label — string, required. Accessible name for the editable control.
//   editing — boolean, default false. Whether the component is in edit mode; bindable.
//   disabled — boolean, default false. Whether editing is disabled.
//   ...restProps — additional HTML attributes spread onto the root <div>.
//
// Syntax:
//   <Editable label="Name" v-model />
//
// Examples:
//   <!-- Basic inline edit -->
//   <Editable label="Name" v-model />
//
//   <!-- With external editing state control -->
//   <Editable label="Title" v-model v-model:editing />
//
// Keyboard:
//   - Enter or Space (display mode): activate edit mode (the native button's own keys)
//   - Enter (edit mode): confirm the edit and return to display mode
//   - Escape (edit mode): cancel the edit and return to display mode
//
// Accessibility:
//   - a native <button> in display mode: focusable, with Enter and Space, no role to add
//   - aria-label provides the accessible name in both modes; in view mode it is "value, label" so the visible
//     text is part of the name (WCAG 2.5.3 label in name)
//   - the button is disabled when `disabled` is true
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses internal draft state to allow cancel without losing original value
//   - Both value and editing support defineModel() two-way binding
//
// References:
//   - WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

import { computed, nextTick, ref, useAttrs, useId, watch } from "vue";
import { useFormResetOf } from "./form-reset";
import { compositeAria } from "./composite-aria";
import { warnMissingName } from "./dev-warning";

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label for the editable control. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Form field name. A form then submits what is shown: the draft while editing, else the value. */
        name?: string;
        /** The id of the form the control belongs to, when the component is outside it. */
        form?: string;
        /** Whether editing is disabled. */
        disabled?: boolean;
    }>(),
    {
        disabled: false,
    },
);

// The button's name starts with its own value; the visible label labelledBy points to is added to it.
const buttonId = `editable-${useId()}`;
warnMissingName(
    "Editable",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const modelValue = defineModel<string>({ default: "" });

const editing = defineModel<boolean>("editing", { default: false });

const draft = ref(modelValue.value);
watch([modelValue, editing], ([saved]) => {
    draft.value = saved;
});
const input = ref<HTMLInputElement | null>(null);
const button = ref<HTMLButtonElement | null>(null);
const hidden = ref<HTMLInputElement | null>(null);

// A named control joins its form, so a reset restores what it started with, as a native field does.
const initial = modelValue.value;
const owned = computed<Element | null>(() => (props.name ? (input.value ?? hidden.value) : null));
useFormResetOf(owned, () => {
    modelValue.value = initial;
    draft.value = initial;
    if (input.value) input.value.value = initial;
});

// The element that had focus is removed by the switch, so focus follows the user to the element that replaces it.
async function startEditing() {
    if (props.disabled) return;
    draft.value = modelValue.value;
    editing.value = true;
    await nextTick();
    input.value?.focus();
}

async function finish() {
    editing.value = false;
    await nextTick();
    button.value?.focus();
}

function confirm() {
    modelValue.value = draft.value;
    void finish();
}

function cancel() {
    draft.value = modelValue.value;
    void finish();
}

function onkeydown(event: KeyboardEvent) {
    if (props.disabled || event.defaultPrevented || event.isComposing) return;
    if (event.key === "Enter") {
        event.preventDefault();
        confirm();
    } else if (event.key === "Escape") {
        event.preventDefault();
        cancel();
    }
}

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
// The button's name starts with its own value.
const buttonLabel = () => {
    const field = aria().name["aria-label"];
    if (!field) return undefined;
    return modelValue.value ? `${modelValue.value}, ${field}` : field;
};
</script>

<template>
    <!-- Editable.vue -->
    <div
        class="editable"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <input
            v-if="editing"
            ref="input"
            class="editable-input"
            type="text"
            :id="inputId"
            v-bind="aria().control"
            :name="name"
            :form="form"
            v-model="draft"
            :disabled="disabled"
            @keydown="onkeydown"
        />
        <button
            v-else
            ref="button"
            class="editable-button"
            type="button"
            :id="modelValue || aria().name['aria-labelledby'] ? buttonId : (inputId ?? buttonId)"
            :aria-labelledby="
                aria().name['aria-labelledby']
                    ? `${buttonId} ${aria().name['aria-labelledby']}`
                    : undefined
            "
            :aria-describedby="aria().control['aria-describedby']"
            :aria-label="buttonLabel()"
            :disabled="disabled"
            @click="startEditing"
        >
            {{ modelValue }}
        </button>
        <input
            v-if="name && !editing"
            ref="hidden"
            type="hidden"
            :name="name"
            :form="form"
            :value="modelValue"
            :disabled="disabled"
        />
    </div>
</template>
