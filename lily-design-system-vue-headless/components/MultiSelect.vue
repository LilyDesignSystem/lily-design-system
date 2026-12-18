<script setup lang="ts">
// MultiSelect component
//
// A headless native <select multiple> (exposed as a listbox). Native
// keyboard and pointer behaviour only.
//
// Props:
//   label -- string, required. Accessible name via aria-label.
//   value -- string[], default []. Bindable via v-model (selected option values).
//   size -- number, optional. Visible rows.
//   required, disabled -- boolean, default false.
//   default slot -- <option> elements (Option component or native).
//   ...attrs -- fall through onto the <select>.
//
// Accessibility: :aria-label="label". Internationalization: label is a prop.

import { ref } from "vue";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Number of visible rows. */
        size?: number;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        size: undefined,
        required: false,
        disabled: false,
    },
);

const modelValue = defineModel<string[]>({ default: () => [] });
const field = ref<HTMLSelectElement | null>(null);
useNameWarning("MultiSelect", props, field);
useFormReset(modelValue, field);
</script>

<template>
    <!-- MultiSelect.vue -->
    <select
        class="multi-select"
        multiple
        :aria-label="label || undefined"
        :size="size"
        ref="field"
        v-model="modelValue"
        :required="required"
        :disabled="disabled"
    >
        <slot />
    </select>
</template>
