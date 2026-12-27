<script setup lang="ts">
// DateField component
//
// A date asked for as three parts, day, month and year, in a <fieldset> named by its
// <legend>, with optional helper text and an error message, all linked by generated
// ids. It suits dates people know by heart, such as a date of birth. The order of the
// parts and every label are the consumer's: there is no regional or English default.
//
// Props:
//   label — string, required. The legend, naming the whole date.
//   dayLabel, monthLabel, yearLabel — string. The parts' labels; each is required when its part is shown.
//   order — "ymd" | "dmy" | "mdy", default "ymd" (ISO 8601). The order of the parts.
//   precision — "day" | "month" | "year", default "day". A month asks for month and year, a year for the year alone;
//     the value is YYYY-MM or YYYY, never padded with an invented day or month (openEHR DV_DATE, FHIR partial dates).
//   v-model — string, default "". YYYY-MM-DD once all three parts are filled, else "".
//     A new value fills the parts.
//   name — string, optional. Base name: the parts are {name}-day, -month, -year.
//   autocomplete — "bday", optional. A date of birth: the parts autocomplete as bday-day, -month, -year.
//   description — string, optional. Helper text, linked from the fieldset.
//   error — string, optional. Error message, linked from the fieldset and announced.
//   required — boolean, default false. Every part is required.
//   disabled — boolean, default false. The fieldset and its parts are disabled.
//   id — string, optional. Base id: the parts are {id}-day, -month, -year.
//
// Syntax:
//   <DateField label="Date of birth" day-label="Day" month-label="Month" year-label="Year" v-model="dob" />
//
// Keyboard:
//   - Tab moves between the parts; each is a native text field
//
// Accessibility:
//   - <fieldset> + <legend> name the group, announced with each part
//   - <label for> names each part
//   - aria-describedby on the fieldset links the description and the error
//   - aria-invalid="true" on each part while an error is shown
//   - role="alert" on the error paragraph announces it
//
// Internationalization:
//   - Every label is a prop, and the order is a prop: no English, no regional default
//
// References:
//   - WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/

import { computed, ref, useAttrs, useId, watch } from "vue";
import { warnMissingName, warnMissingProp } from "./dev-warning";

import {
    dateParts,
    dateSequence,
    join,
    split,
    type Part,
    type Parts,
    restoreDateFields,
} from "./date-parts";
import { useFormResetOf } from "./form-reset";

// The caller's attributes are placed by hand, so their aria-describedby is added to the component's, not put in its place.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** The legend, naming the whole date. */
        label: string;
        /** The day part's label; required when precision is "day". */
        dayLabel?: string;
        /** The month part's label; required unless precision is "year". */
        monthLabel?: string;
        /** The year part's label. */
        yearLabel: string;
        /** The order of the parts. Default "ymd" (ISO 8601). */
        order?: "ymd" | "dmy" | "mdy";
        /** How much of the date is asked for. Default "day". */
        precision?: "day" | "month" | "year";
        /** Base name: the parts are {name}-day, {name}-month, {name}-year. */
        name?: string;
        form?: string;
        /** "bday" for a date of birth. */
        autocomplete?: "bday";
        /** Helper text, linked from the fieldset. */
        description?: string;
        /** Error message, linked from the fieldset and announced. */
        error?: string;
        /** Every part is required. */
        required?: boolean;
        /** The fieldset and its parts are disabled. */
        disabled?: boolean;
        /** Base id for the parts; auto-generated if omitted. */
        id?: string;
    }>(),
    {
        dayLabel: undefined,
        monthLabel: undefined,
        order: "ymd",
        precision: "day",
        name: undefined,
        autocomplete: undefined,
        description: undefined,
        error: undefined,
        required: false,
        disabled: false,
        id: undefined,
    },
);

const modelValue = defineModel<string>({ default: "" });
warnMissingName("DateField", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const shownParts = computed(() => dateParts(props.precision));
if (shownParts.value.includes("day"))
    warnMissingProp("DateField", "dayLabel", props.dayLabel, "the day part needs a label.");
if (shownParts.value.includes("month"))
    warnMissingProp("DateField", "monthLabel", props.monthLabel, "the month part needs a label.");

const generatedId = `date-field-${useId()}`;
const baseId = computed(() => props.id ?? generatedId);
const descriptionId = computed(() => `${baseId.value}-desc`);
const errorId = computed(() => `${baseId.value}-error`);
const describedBy = computed(
    () =>
        [props.description ? descriptionId.value : "", props.error ? errorId.value : ""]
            .filter(Boolean)
            .join(" ") || undefined,
);
const labels = computed<Parts>(() => ({
    day: props.dayLabel ?? "",
    month: props.monthLabel ?? "",
    year: props.yearLabel,
}));
const sequence = computed(() => dateSequence(props.order, shownParts.value));

const parts = ref<Parts>(split(modelValue.value, shownParts.value));
watch([modelValue, shownParts], ([value, shown], [, previous]) => {
    // A value set from outside fills the parts; one the parts produced leaves them as typed.
    if (previous !== shown || value !== join(parts.value, shown)) parts.value = split(value, shown);
});

function update(part: Part, text: string) {
    const shown = shownParts.value;
    const reset = takeReset();
    const base = reset ? split(initial, shown) : parts.value;
    parts.value = { ...base, [part]: text };
    if (reset) restoreDateFields(root.value, parts.value, shown);
    modelValue.value = join(parts.value, shown);
}

// A form reset blanks the parts in the DOM; put the model and the parts back to the first value.
const root = ref<HTMLFieldSetElement | null>(null);
const initial = modelValue.value;
const takeReset = useFormResetOf(root, () => {
    const shown = shownParts.value;
    const restored = split(initial, shown);
    modelValue.value = restored.year ? initial : "";
    parts.value = restored;
    restoreDateFields(root.value, restored, shown);
});
</script>

<template>
    <!-- DateField.vue -->
    <fieldset
        :form="form"
        ref="root"
        class="date-field"
        :data-precision="precision === 'day' ? undefined : precision"
        :disabled="disabled"
        v-bind="$attrs"
        :aria-describedby="
            [describedBy, $attrs['aria-describedby']].filter(Boolean).join(' ') || undefined
        "
    >
        <legend>{{ label }}</legend>
        <template
            v-for="part in sequence"
            :key="part"
        >
            <label :for="`${baseId}-${part}`">{{ labels[part] }}</label>
            <input
                :form="form"
                :class="`date-field-${part}`"
                :id="`${baseId}-${part}`"
                :name="name ? `${name}-${part}` : undefined"
                type="text"
                inputmode="numeric"
                :autocomplete="autocomplete === 'bday' ? `bday-${part}` : undefined"
                :maxlength="part === 'year' ? 4 : 2"
                :value="parts[part]"
                :required="required"
                :aria-invalid="error ? true : undefined"
                @input="update(part, ($event.target as HTMLInputElement).value)"
            />
        </template>
        <p
            v-if="description"
            :id="descriptionId"
        >
            {{ description }}
        </p>
        <p
            v-if="error"
            :id="errorId"
            role="alert"
        >
            {{ error }}
        </p>
    </fieldset>
</template>
