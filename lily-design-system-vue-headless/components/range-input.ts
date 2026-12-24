import { computed, watch, type Ref } from "vue";
import { nativeRangeValue, rangeLimits, rangeValue } from "./range-value";
import { useFormResetOf } from "./form-reset";

/** Keep a numeric model and native range in sync across scale changes and resets. */
export function useRangeInput(
    props: { min: number; max: number; step: number },
    modelValue: Ref<number>,
    field: Ref<HTMLInputElement | null>,
) {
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
    const takeReset = useFormResetOf(field, () => {
        // Reset may have rounded the initial position to a new step.
        if (field.value) modelValue.value = field.value.valueAsNumber;
    });
    return { initial, limits, move };
}
