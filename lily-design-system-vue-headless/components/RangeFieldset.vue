<script setup lang="ts">
// RangeFieldset component
//
// A headless two-thumb range: a <fieldset> with a visible <legend> and two native
// <input type="range"> on one scale, for the minimum and the maximum of a span of values.
// The thumbs cannot cross: a thumb moved past the other stops where the other is. Each
// input is its own form field, and a form reset puts both back (tasks.md P34-T1).
//
// Keyboard: native range keys on each thumb; Tab moves from the lower to the upper.
// References: https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/

import { computed, onBeforeUnmount, ref, watch, watchPostEffect } from "vue";
import { rangeLimits, rangePair, nativeRangePair } from "./range-value";
import { followReset } from "./after-form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** Visible name of the whole range. */
        legend: string;
        /** Accessible name of the lower thumb. */
        minimumLabel: string;
        /** Accessible name of the upper thumb. */
        maximumLabel: string;
        /** Lowest value either thumb can take. */
        min?: number;
        /** Highest value either thumb can take. */
        max?: number;
        /** Increment of both thumbs. */
        step?: number;
        /** Form field name of the lower value. */
        minimumName?: string;
        /** Form field name of the upper value. */
        maximumName?: string;
        /** Disables both thumbs. */
        disabled?: boolean;
        /** Form id for both thumbs when the group is outside its form. */
        form?: string;
    }>(),
    { min: 0, max: 100, step: 1, disabled: false },
);

const emit = defineEmits<{ change: [minimum: number, maximum: number] }>();

warnMissingProp(
    "RangeFieldset",
    "legend",
    props.legend,
    "The group of thumbs has no visible name.",
);
warnMissingName("RangeFieldset minimum", props.minimumLabel);
warnMissingName("RangeFieldset maximum", props.maximumLabel);

/** Lower value; v-model:minimum. */
const minimum = defineModel<number>("minimum");
/** Upper value; v-model:maximum. */
const maximum = defineModel<number>("maximum");

// The values a form reset returns to.
const limits = computed(() => rangeLimits(props.min, props.max));
const initial = rangePair(
    minimum.value ?? limits.value.min,
    maximum.value ?? limits.value.max,
    limits.value,
);
const lower = ref<HTMLInputElement | null>(null);
const upper = ref<HTMLInputElement | null>(null);

watch(
    [minimum, maximum, limits, () => props.step],
    ([min, max, scale], [oldMin, oldMax]) => {
        const low = lower.value,
            high = upper.value;
        if (!low || !high) return;
        nativeRangePair(
            low,
            high,
            Object.is(min, oldMin) ? low.valueAsNumber : (min ?? scale.min),
            Object.is(max, oldMax) ? high.valueAsNumber : (max ?? scale.max),
            scale,
        );
    },
    { flush: "post" },
);

// Read both native values after reset unless an input already consumed the pair.
const follow = followReset(() => {
    minimum.value = lower.value!.valueAsNumber;
    maximum.value = upper.value!.valueAsNumber;
});
watchPostEffect(() => {
    void props.form;
    follow(lower.value?.form ?? null);
});
onBeforeUnmount(() => follow(null));

function move(which: "lower" | "upper") {
    const low = lower.value!;
    const high = upper.value!;
    if ((which === "lower" ? low : high).matches(":disabled")) return;
    follow.takeReset();
    if (which === "lower" && Number(low.value) > Number(high.value)) low.value = high.value;
    if (which === "upper" && Number(high.value) < Number(low.value)) high.value = low.value;
    minimum.value = Number(low.value);
    maximum.value = Number(high.value);
    emit("change", low.valueAsNumber, high.valueAsNumber);
}
</script>

<template>
    <!-- RangeFieldset.vue -->
    <fieldset
        class="range-fieldset"
        :form="form"
        :disabled="disabled"
    >
        <legend class="range-fieldset-legend">{{ legend }}</legend>
        <input
            ref="lower"
            class="range-fieldset-minimum"
            type="range"
            :aria-label="minimumLabel"
            :name="minimumName"
            :form="form"
            :min="limits.min"
            :max="limits.max"
            :step="step"
            :defaultValue="initial.low"
            @input="move('lower')"
        />
        <input
            ref="upper"
            class="range-fieldset-maximum"
            type="range"
            :aria-label="maximumLabel"
            :name="maximumName"
            :form="form"
            :min="limits.min"
            :max="limits.max"
            :step="step"
            :defaultValue="initial.high"
            @input="move('upper')"
        />
    </fieldset>
</template>
