<script setup lang="ts">
// NumericRatingScalePicker: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12). A fieldset
// named by its legend, one native radio per number, the consumer's anchor words linked to the end radios. v-model.
// Props: NumericRatingScalePicker.md.
import { computed, ref, useAttrs, useId } from "vue";
import { useFormResetOf } from "./form-reset";
import { ratingDescription, restoreRating } from "./rating-scale";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** The question, rendered as the legend. */
        label: string;
        min?: number;
        max?: number;
        minLabel?: string;
        maxLabel?: string;
        name?: string;
        form?: string;
        required?: boolean;
    }>(),
    { min: 0, max: 10, name: "rating", required: false },
);
const value = defineModel<string>({ default: "" });
warnMissingName("NumericRatingScalePicker", props.label, useAttrs()["aria-labelledby"]);

// useId, not Math.random: the server and the browser must agree on the id.
const id = `numeric-rating-scale-picker-${useId()}`;
const steps = computed(() =>
    Array.from({ length: Math.max(0, props.max - props.min + 1) }, (_, i) => props.min + i),
);
const root = ref<HTMLFieldSetElement | null>(null);
const initial = value.value;
const takeReset = useFormResetOf(root, () => {
    value.value = initial;
    restoreRating(root.value, initial);
});
function choose(step: number) {
    takeReset();
    value.value = String(step);
}
</script>

<template>
    <!-- NumericRatingScalePicker.vue -->
    <fieldset
        ref="root"
        class="numeric-rating-scale-picker"
        :form="form"
    >
        <legend class="numeric-rating-scale-picker-legend">{{ label }}</legend>
        <span
            v-if="minLabel"
            :id="`${id}-min`"
            class="numeric-rating-scale-picker-min-label"
            >{{ minLabel }}</span
        >
        <span class="numeric-rating-scale-picker-options">
            <label
                v-for="(step, i) in steps"
                :key="step"
                class="numeric-rating-scale-picker-option"
            >
                <input
                    type="radio"
                    :name="name"
                    :form="form"
                    :value="String(step)"
                    :checked="value === String(step)"
                    :required="required && i === 0"
                    :aria-describedby="
                        ratingDescription(id, i === 0, i === steps.length - 1, minLabel, maxLabel)
                    "
                    @change="choose(step)"
                />
                {{ step }}
            </label>
        </span>
        <span
            v-if="maxLabel"
            :id="`${id}-max`"
            class="numeric-rating-scale-picker-max-label"
            >{{ maxLabel }}</span
        >
    </fieldset>
</template>
