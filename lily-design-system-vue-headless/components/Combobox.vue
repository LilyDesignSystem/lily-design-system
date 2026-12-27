<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, shallowRef, useAttrs, watch } from "vue";
import { compositeAria } from "./composite-aria";
import { attachCombobox, setActiveOption } from "./combobox-keys";
import { usePopoverState } from "./popover";
// Combobox component
//
// A headless combobox combining a text input with a dropdown listbox of
// suggestions for autocomplete or type-ahead search experiences. Users type into
// the input to filter suggestions, then select from matching options in the
// dropdown. Commonly used for search fields, address inputs, tag selectors, and
// choosing from large option sets.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label on both input and listbox.
//   describedBy — string, optional. Ids put in aria-describedby on the inner input, such as Field's description and
//     error (its describedBy), which fallthrough attributes cannot reach because they go to the wrapper (P96-T17).
//   invalid — boolean, default false. Sets aria-invalid="true" on the inner input while an error is shown.
//   value — string, default "". Bindable current text input value.
//   open — boolean, default false. Bindable dropdown visibility state.
//   select event. The chosen option's data-value, else its text.
//   inputId — string, optional. The id of the inner input, for a <label for> such as Field's.
//   selected — string, default "". v-model:selected. The chosen option's data-value (else its text); typing clears it,
//     since the text then names no chosen option.
//   name — string, optional. When set, a hidden input carries `selected` for a form: the chosen option's value, not the
//     words in the field. A form reset puts the text and the selection back to what they were given first (P96-T45).
//   form — string, optional. The id of the form the hidden input belongs to, when the combobox sits outside it.
//   default slot. Option elements rendered inside the listbox dropdown.
//   ...restProps — additional HTML attributes spread onto the wrapper <div>.
//
// Syntax:
//   <Combobox label="Search" v-model v-model:open>
//     <div role="option">Option 1</div>
//   </Combobox>
//
//   <!-- In a form: sends medicine=amoxicillin, not the words shown -->
//   <Combobox label="Medicine" name="medicine" v-model v-model:selected="medicine" v-model:open>
//     <div role="option" data-value="amoxicillin">Amoxicillin</div>
//   </Combobox>
//
// Examples:
//   <!-- Combobox with filtered options -->
//   <Combobox label="Select a fruit" v-model v-model:open>
//     <div v-for="option in filtered" role="option">{{ option }}</div>
//   </Combobox>
//
// Keyboard:
//   - ArrowDown, ArrowUp: open on the first or last option, then move and wrap
//   - Home, End: jump to the first or last option while open
//   - Enter: choose the highlighted option
//   - Escape: close while open; left alone while closed
//   - Alt+ArrowDown opens without a highlight; Alt+ArrowUp closes
//
// Accessibility:
//   - role="combobox" on the input identifies it as a combobox widget
//   - aria-expanded reflects the open state for screen readers
//   - aria-controls links the input to the associated listbox by ID
//   - aria-autocomplete="list" indicates suggestions are provided via a list
//   - role="listbox" on the dropdown identifies selectable options
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//   - All option content is provided by consumers through the default slot
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Generates a unique listboxId for the aria-controls relationship
//   - Consumer is responsible for filtering options based on value
//   - combobox-keys.ts owns the keys, typing, blur and pointer: the one module the catalogs share
//
// References:
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import { useId, ref } from "vue";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label. */
        label?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** The id of the inner input, for a <label for> such as Field's. */
        inputId?: string;
        /** Form field name: a hidden input sends the chosen option's value, not the words in the field (tasks.md P96-T45). */
        name?: string;
        /** The id of the form the hidden input belongs to, when the combobox is outside it. */
        form?: string;
        /** Ids for aria-describedby on the inner input, such as Field's describedBy (tasks.md P96-T17). */
        describedBy?: string;
        /** aria-invalid="true" on the inner input while an error is shown, such as Field's invalid. */
        invalid?: boolean;
        /** How many options match the text, as the consumer counts them. */
        resultCount?: number;
        /** The count in the consumer's words, announced politely when typing pauses. */
        resultsLabel?: (count: number) => string;
        /** The consumer's words when nothing matches, shown and announced. */
        noResultsLabel?: string;
        /** How long typing must pause, in milliseconds, before the count is announced. Default 500. */
        statusDelay?: number;
    }>(),
    {
        inputId: undefined,
        name: undefined,
        form: undefined,
        describedBy: undefined,
        invalid: false,
        resultCount: undefined,
        resultsLabel: undefined,
        noResultsLabel: undefined,
        statusDelay: 500,
    },
);

warnMissingName(
    "Combobox",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ select: [value: string] }>();

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);

const open = defineModel<boolean>("open", { default: false });

// The chosen option's value, cleared when the person types; a hidden input sends it with a form (P96-T45).
const selected = defineModel<string>("selected", { default: "" });
const initialSelected = selected.value;
const takeReset = useFormReset(modelValue, field, () => {
    open.value = false;
    selected.value = initialSelected;
});

const listboxId = `combobox-${useId()}`;

const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, open);

let detach: (() => void) | undefined;
onMounted(() => {
    detach = attachCombobox(field.value as HTMLInputElement, panelEl.value!, {
        flushReset: takeReset.flush,
        open: () => open.value,
        setOpen: (next) => {
            open.value = next;
        },
        choose: (chosen) => {
            takeReset();
            modelValue.value = chosen;
            selected.value = chosen;
            emit("select", chosen);
        },
    });
});
onBeforeUnmount(() => detach?.());

// The count, or "no matches", in the consumer's words, after typing pauses (P34-T2).
const status = ref("");
const announcement = computed(() => {
    const count = props.resultCount;
    if (!open.value || count === undefined) return "";
    return count === 0 ? (props.noResultsLabel ?? "") : (props.resultsLabel?.(count) ?? "");
});
watch(
    [announcement, modelValue, () => props.statusDelay],
    ([words, , delay], _, onCleanup) => {
        if (!words) {
            status.value = "";
            return;
        }
        const timer = setTimeout(() => (status.value = words), delay);
        onCleanup(() => clearTimeout(timer));
    },
    { immediate: true },
);

// Closed from outside: no highlight survives into the next opening.
watch(open, (isOpen) => {
    if (!isOpen && field.value && panelEl.value) setActiveOption(field.value, panelEl.value, null);
});

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
        describedBy: props.describedBy,
        invalid: props.invalid,
    });
</script>

<template>
    <!-- Combobox.vue -->
    <div
        class="combobox"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <input
            type="text"
            role="combobox"
            :form="form"
            :id="inputId"
            v-bind="aria().control"
            :aria-expanded="open"
            :aria-controls="listboxId"
            aria-autocomplete="list"
            ref="field"
            v-model="modelValue"
            @input="selected = ''"
        />
        <input
            v-if="name"
            type="hidden"
            :name="name"
            :value="selected"
            :form="form"
        />
        <div
            ref="panelEl"
            popover="manual"
            role="listbox"
            :id="listboxId"
            v-bind="aria().name"
        >
            <slot />
        </div>
        <p
            v-if="resultsLabel || noResultsLabel"
            class="combobox-status"
            role="status"
            :data-results="resultCount"
        >
            {{ status }}
        </p>
    </div>
</template>
