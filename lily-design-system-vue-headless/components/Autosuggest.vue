<script setup lang="ts">
// Autosuggest component
//
// A text input that proposes matching options as users type: the WAI-ARIA
// combobox pattern with list autocomplete. The input is the combobox; the
// suggestions are a listbox of options. The consumer computes the
// suggestions on the `input` event (filtering, fetching) and passes them back
// in `suggestions`; the component owns the open state, the highlight, the
// keys and the selection.
//
// Props:
//   label — string, required. Accessible name of the input and the listbox.
//   v-model (modelValue) — string, default "". The input's text.
//   suggestions — { value: string; label: string }[], default []. The options to show.
//   placeholder — string, optional. Placeholder text.
//   name — string, optional. Form field name of the input.
//   Attributes fall through to the root <div>.
//
// Events:
//   input — (query: string) as the user types.
//   select — (value: string) when a suggestion is chosen.
//
// Syntax:
//   <Autosuggest v-model="country" label="Country" :suggestions="suggestions" @input="search" />
//
// Keyboard:
//   - ArrowDown: open the list / highlight the next option (wraps)
//   - ArrowUp: open the list / highlight the previous option (wraps)
//   - Alt+ArrowDown: open without moving the highlight; Alt+ArrowUp: close
//   - Home / End: highlight the first / last option while the list is open
//   - Enter: choose the highlighted option
//   - Escape: close the list without choosing
//
// Accessibility:
//   - role="combobox" on the input, aria-autocomplete="list", aria-expanded,
//     aria-controls naming the listbox, aria-activedescendant naming the
//     highlighted option (which carries aria-selected="true")
//   - The list stays in the DOM, hidden while closed, so aria-controls always resolves
//
// Claude rules:
//   - Choosing an option writes its `value` into the input and closes the list
//   - The list opens only while there are suggestions; blur closes it
//   - Pressing on an option does not blur the input, so a click can choose it
//
// References:
//   - WAI-ARIA APG combobox pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

import { computed, ref, useId, useAttrs, watch } from "vue";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { autosuggestKey, suggestionIndex } from "./autosuggest-keys";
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
        /** The options to show. */
        suggestions?: { value: string; label: string }[];
        /** Placeholder text. */
        placeholder?: string;
        /** Form field name. */
        name?: string;
    }>(),
    {
        suggestions: () => [],
        placeholder: undefined,
        name: undefined,
    },
);

warnMissingName(
    "Autosuggest",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ input: [query: string]; select: [value: string] }>();

/** The input's text. */
const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | null>(null);
const takeReset = useFormReset(modelValue, field, onblur);

const uid = useId();
const listId = `autosuggest-list-${uid}`;
const optionId = (index: number) => `autosuggest-option-${uid}-${index}`;

const wanted = ref(false);
const list = ref<HTMLUListElement | null>(null);
const activeValue = ref<string>();
const active = computed(() => suggestionIndex(props.suggestions, activeValue.value));
watch(
    active,
    (index) => {
        if (index < 0) activeValue.value = undefined;
        else list.value?.children[index]?.scrollIntoView?.({ block: "nearest" });
    },
    { flush: "post" },
);
const open = computed(() => wanted.value && props.suggestions.length > 0);

function choose(index: number) {
    const suggestion = props.suggestions[index];
    if (!suggestion) return;
    takeReset();
    modelValue.value = suggestion.value;
    wanted.value = false;
    activeValue.value = undefined;
    emit("select", suggestion.value);
}

function oninput(event: Event) {
    modelValue.value = (event.target as HTMLInputElement).value;
    wanted.value = true;
    activeValue.value = undefined;
    emit("input", modelValue.value);
}

function onkeydown(event: KeyboardEvent) {
    takeReset.flush();
    const action = autosuggestKey(event, props.suggestions.length, wanted.value, active.value);
    if (!action) return;
    if (action.kind !== "close" || open.value) event.preventDefault();
    if (action.kind === "close") return onblur();
    if (action.kind === "choose") return choose(active.value);
    wanted.value = true;
    activeValue.value = props.suggestions[action.index]?.value;
}

function onblur() {
    wanted.value = false;
    activeValue.value = undefined;
}

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- Autosuggest.vue -->
    <div
        class="autosuggest"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <input
            ref="field"
            class="autosuggest-input"
            type="text"
            role="combobox"
            autocomplete="off"
            :id="inputId"
            v-bind="aria().control"
            aria-autocomplete="list"
            :aria-expanded="open"
            :aria-controls="listId"
            :aria-activedescendant="open && active >= 0 ? optionId(active) : undefined"
            :placeholder="placeholder"
            :name="name"
            :value="modelValue"
            @input="oninput"
            @keydown="onkeydown"
            @blur="onblur"
        />
        <ul
            ref="list"
            :id="listId"
            class="autosuggest-list"
            role="listbox"
            v-bind="aria().name"
            :hidden="!open"
            @mousedown.prevent
        >
            <li
                v-for="(suggestion, index) in suggestions"
                :id="optionId(index)"
                :key="suggestion.value"
                class="autosuggest-option"
                role="option"
                :aria-selected="index === active"
                :data-value="suggestion.value"
                @click="choose(index)"
            >
                {{ suggestion.label }}
            </li>
        </ul>
    </div>
</template>
