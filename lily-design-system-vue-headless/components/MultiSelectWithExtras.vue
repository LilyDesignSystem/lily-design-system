<script setup lang="ts">
// MultiSelectWithExtras component
//
// A wrapper <div> with before/after slots around a native <select multiple>.
//
// Props:
//   label -- string, required. aria-label on the <select> (not the wrapper).
//   value -- string[], default []. Bindable via v-model.
//   size -- number, optional. Visible rows.
//   required, disabled -- boolean, default false.
//   default slot -- <option> elements; "before" / "after" slots around the select.
//   ...attrs -- fall through onto the wrapper <div>.

import { ref, useAttrs } from "vue";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label. */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Submission name of the inner select. */
        name?: string;
        /** Id of an external form that owns the select. */
        form?: string;
        /** Number of visible rows. */
        size?: number;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        size: undefined,
        name: undefined,
        form: undefined,
        required: false,
        disabled: false,
    },
);

warnMissingName(
    "MultiSelectWithExtras",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const modelValue = defineModel<string[]>({ default: () => [] });
const field = ref<HTMLSelectElement | null>(null);
useFormReset(modelValue, field);

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- MultiSelectWithExtras.vue -->
    <div
        class="multi-select-with-extras"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <slot name="before" />
        <select
            multiple
            :id="inputId"
            :name="name"
            :form="form"
            v-bind="aria().control"
            :size="size"
            ref="field"
            v-model="modelValue"
            :required="required"
            :disabled="disabled"
        >
            <slot />
        </select>
        <slot name="after" />
    </div>
</template>
