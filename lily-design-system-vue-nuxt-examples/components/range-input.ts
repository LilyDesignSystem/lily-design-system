import { computed, watch, type Ref } from "vue";
import { nativeRangeValue, rangeLimits, rangeValue, steppedRangeValue } from "./range-value";
import { useFormResetOf } from "./form-reset";

/** Keep a numeric model and native range in sync across scale changes and resets. */
export function useRangeInput(
    props: { min: number; max: number; step: number },
    modelValue: Ref<number>,
    field: Ref<HTMLInputElement | null>,
    kind: "range" | "angle" = "range",
) {
    const limits = computed(() => rangeLimits(props.min, props.max, kind === "angle" ? 360 : 100));
    const position = computed(() => {
        const { min, max } = limits.value;
        return kind === "angle"
            ? steppedRangeValue(modelValue.value, min, max, props.step)
            : rangeValue(modelValue.value, min, max);
    });
    // Updating the value attribute on every edit also changes the reset default.
    const initial = position.value;
    watch(
        [position, limits, () => props.step],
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
    return { initial, limits, move, position };
}
