<script setup lang="ts">
// RangeInput component
//
// A headless slider control using the native <input type="range"> element for
// selecting a numeric value within a defined range. It renders a draggable track
// and handle with configurable minimum, maximum, and step values, and provides a
// bindable value prop for two-way data binding. Commonly used for volume controls,
// brightness settings, price filters, and continuous numeric spectrum selections.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — number, default 50. Current numeric value; bindable with v-model.
//   min — number, default 0. Minimum allowed value.
//   max — number, default 100. Maximum allowed value.
//   step — number, default 1. Increment between selectable values.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <RangeInput label="Volume" v-model />
//
// Examples:
//   <!-- Volume slider -->
//   <RangeInput label="Volume" v-model :min="0" :max="100" />
//
//   <!-- Price range with step -->
//   <RangeInput label="Price range" v-model="price" :min="10" :max="500" :step="10" />
//
// Keyboard:
//   - Left Arrow / Down Arrow: decrease value by one step
//   - Right Arrow / Up Arrow: increase value by one step
//   - Home: set to minimum value
//   - End: set to maximum value
//   - Page Down: decrease by a larger step (browser-defined)
//   - Page Up: increase by a larger step (browser-defined)
//
// Accessibility:
//   - aria-label provides the accessible name since no visible <label> is associated
//   - Native <input type="range"> provides implicit slider role and value announcements
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Default value is 50, centered in the default 0-100 range
//   - Do not wrap in a <div> — renders a bare <input> element
//   - Keyboard interactions are provided natively by <input type="range">
//
// References:
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
//   - MDN input type="range": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/range

import { computed, ref, watch } from "vue";
import { nativeRangeValue, rangeLimits, rangeValue } from "./range-value";
import { useFormResetOf } from "./form-reset";
import { useNameWarning } from "./name-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Minimum value. */
        min?: number;
        /** Maximum value. */
        max?: number;
        /** Step increment. */
        step?: number;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        min: 0,
        max: 100,
        step: 1,
        disabled: false,
    },
);

const modelValue = defineModel<number>({ default: 50 });
const field = ref<HTMLInputElement | null>(null);
const limits = computed(() => rangeLimits(props.min, props.max));
// Updating the value attribute on every edit also changes the reset default.
const initial = rangeValue(modelValue.value, limits.value.min, limits.value.max);
watch(
    [modelValue, limits, () => props.step],
    ([current, scale]) => {
        // An input can queue this watcher just before form.reset() runs.
        if (takeReset.flush()) return;
        if (field.value) nativeRangeValue(field.value, current, scale.min, scale.max);
    },
    { flush: "post" },
);
function move() {
    if (field.value && !field.value.matches(":disabled"))
        modelValue.value = field.value.valueAsNumber;
}
useNameWarning("RangeInput", props, field);
const takeReset = useFormResetOf(field, () => {
    // Reset may have rounded the initial position to a new step.
    if (field.value) modelValue.value = field.value.valueAsNumber;
});
</script>

<template>
    <!-- RangeInput.vue -->
    <input
        class="range-input"
        type="range"
        :aria-label="label || undefined"
        ref="field"
        :min="limits.min"
        :max="limits.max"
        :step="step"
        :value.attr="initial"
        @input="move"
        :disabled="disabled"
    />
</template>
