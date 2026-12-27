<script setup lang="ts">
// TextInputWithSearch component
//
// A headless component that wraps a native <input type="text"> and
// <button type="button"> inside a <div role="search">. The search button
// triggers a callback with the current input value. Pressing Enter in the
// input also triggers the search.
//
// Props:
//   label — string, required. Accessible name for the search region via aria-label.
//   inputLabel — string, required. No default: the words are yours. Accessible name for the text input.
//   searchLabel — string, required. No default: the words are yours. Accessible label and text for the search button.
//   placeholder — string, optional. Placeholder text for the input.
//   onsearch — (value: string) => void, optional. Callback when search is triggered.
//   required — boolean, default false. Whether the input is required.
//   disabled — boolean, default false. Whether the input and button are disabled.
//
// Models:
//   modelValue — string, default "". Bindable text input value.
//
// Syntax:
//   <TextInputWithSearch label="Site search" input-label="Search terms" search-label="Search"
//       @search="handleSearch" v-model="query" />
//
// Events:
//   search — (value: string). Emitted with the onsearch callback, so @search and :onsearch both work.
//
// Keyboard:
//   - Tab: Moves focus between input and search button
//   - Enter in input: Triggers search
//   - Enter/Space on button: Triggers search
//
// Accessibility:
//   - role="search" on wrapper for search landmark
//   - aria-label on region, input, and button
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling

import { onMounted, ref, useAttrs } from "vue";
import { useFormReset } from "./form-reset";
import { searchValue } from "./search-action";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        label?: string;
        inputLabel: string;
        /** Form field name, on the inner control, so a form submits what was typed. */
        name?: string;
        /** The id of the form the control belongs to, when the component is outside it. */
        form?: string;
        searchLabel: string;
        placeholder?: string;
        onsearch?: (value: string) => void;
        required?: boolean;
        disabled?: boolean;
    }>(),
    {
        placeholder: undefined,
        required: false,
        disabled: false,
    },
);

warnMissingName(
    "TextInputWithSearch",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ search: [value: string] }>();

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | null>(null);
const initial = modelValue.value;
const takeReset = useFormReset(modelValue, field);
onMounted(() => {
    // A native reset must restore the original query before validation.
    field.value!.defaultValue = initial;
});

function handleSearch(event: KeyboardEvent | MouseEvent) {
    if (takeReset()) modelValue.value = initial;
    const query = searchValue(field.value, event);
    if (query === undefined) return;
    props.onsearch?.(query);
    emit("search", query);
}
</script>

<template>
    <!-- TextInputWithSearch.vue -->
    <div
        class="text-input-with-search"
        role="search"
        :aria-label="label || undefined"
    >
        <input
            :name="name"
            :form="form"
            type="text"
            :aria-label="inputLabel"
            ref="field"
            v-model="modelValue"
            :placeholder="placeholder"
            :required="required"
            :disabled="disabled"
            @keydown="handleSearch"
        />
        <button
            type="button"
            :aria-label="searchLabel"
            @click="handleSearch"
            :disabled="disabled"
        >
            {{ searchLabel }}
        </button>
    </div>
</template>
