<script setup lang="ts">
// QuantityInputDiv: a quantity entered as a number and a unit, each unit with its own min, max and step (tasks.md P29-T8). A
// group with a labelled number input and, for more than one unit, a labelled unit <select>; one unit is text linked by
// aria-describedby. Nothing is converted. Props: QuantityInputDiv.md.
import { computed, ref, useAttrs, useId, watch } from "vue";
import { acceptQuantityEdit } from "./quantity-edit";
import { useFormReset, useFormResetOf } from "./form-reset";
import { warnMissingName, warnMissingProp } from "./dev-warning";

type Unit = { value: string; label: string; min?: number; max?: number; step?: number | "any" };

const props = withDefaults(
    defineProps<{
        /** The group's name. */
        label?: string;
        /** The number input's label. */
        magnitudeLabel: string;
        /** The unit select's label; required when there is more than one unit. */
        unitLabel?: string;
        /** The units offered, each with its own limits; the first is the default. */
        units: Unit[];
        name?: string;
        form?: string;
        required?: boolean;
        disabled?: boolean;
        id?: string;
    }>(),
    { unitLabel: undefined, name: undefined, required: false, disabled: false, id: undefined },
);

const magnitude = defineModel<string>("magnitude", { default: "" });
const unit = defineModel<string>("unit", { default: "" });

warnMissingName(
    "QuantityInputDiv",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);
warnMissingProp(
    "QuantityInputDiv",
    "magnitudeLabel",
    props.magnitudeLabel,
    "the number needs a label.",
);
if (props.units.length > 1)
    warnMissingProp(
        "QuantityInputDiv",
        "unitLabel",
        props.unitLabel,
        "the unit choice needs a label.",
    );

const generated = `quantity-input-div-${useId()}`;
const baseId = computed(() => props.id ?? generated);
const chosen = computed(() => props.units.find((u) => u.value === unit.value) ?? props.units[0]);
watch(
    [unit, () => chosen.value?.value ?? ""],
    ([current, available]) => {
        if (current !== available) unit.value = available;
    },
    { immediate: true },
);

// A form reset puts the native controls back; put the models back with them.
const number = ref<HTMLInputElement | null>(null);
const select = ref<HTMLSelectElement | null>(null);
const initialUnit = chosen.value?.value ?? "";
useFormReset(magnitude, number);
const takeUnitReset = useFormResetOf(select, () => {
    const restored = props.units.find((option) => option.value === initialUnit) ?? props.units[0];
    unit.value = restored?.value ?? "";
    if (select.value) select.value.value = restored?.value ?? "";
});

function editMagnitude(event: Event) {
    const field = event.currentTarget as HTMLInputElement;
    if (acceptQuantityEdit(field, magnitude.value)) magnitude.value = field.value;
}

function editUnit(event: Event) {
    const field = event.currentTarget as HTMLSelectElement;
    if (!acceptQuantityEdit(field, chosen.value!.value)) return;
    takeUnitReset();
    unit.value = field.value;
}
</script>

<template>
    <!-- QuantityInputDiv.vue -->
    <div
        class="quantity-input-div"
        role="group"
        :aria-label="label || undefined"
    >
        <label :for="`${baseId}-magnitude`">{{ magnitudeLabel }}</label>
        <input
            :id="`${baseId}-magnitude`"
            ref="number"
            :form="form"
            :value="magnitude"
            @input="editMagnitude"
            class="quantity-input-div-magnitude"
            :name="name ? `${name}-magnitude` : undefined"
            type="number"
            inputmode="decimal"
            :min="chosen?.min"
            :max="chosen?.max"
            :step="chosen?.step"
            :aria-describedby="units.length === 1 ? `${baseId}-unit` : undefined"
            :required="required"
            :disabled="disabled"
        />
        <template v-if="units.length > 1">
            <label :for="`${baseId}-unit`">{{ unitLabel }}</label>
            <select
                :id="`${baseId}-unit`"
                ref="select"
                :form="form"
                :value="chosen?.value"
                @change="editUnit"
                class="quantity-input-div-unit"
                :name="name ? `${name}-unit` : undefined"
                :required="required"
                :disabled="disabled"
            >
                <option
                    v-for="option in units"
                    :key="option.value"
                    :value="option.value"
                >
                    {{ option.label }}
                </option>
            </select>
        </template>
        <template v-else-if="units.length === 1">
            <span
                :id="`${baseId}-unit`"
                class="quantity-input-div-unit"
                >{{ units[0].label }}</span
            >
            <input
                v-if="name"
                type="hidden"
                :form="form"
                :name="`${name}-unit`"
                :value="units[0].value"
                :disabled="disabled"
            />
        </template>
    </div>
</template>
