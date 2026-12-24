<script setup lang="ts">
// TagInputDiv component
//
// A group holding the consumer's tags and a text field that adds to them. When
// the user types a value and presses Enter, the component emits add with the
// trimmed text and clears the field. The tags are the consumer's: it keeps the
// collection and renders it in the default slot, with its own remove buttons.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the group and the field, via aria-label.
//   value — string, default "". Current input text; bindable with v-model.
//   add — emitted with the trimmed value when Enter is pressed with non-empty text.
//   onadd — (value: string) => void | boolean, optional. Called with the same value before add is emitted; return false
//     to reject it: the field keeps the text, so the person can correct it (tasks.md P96-T16).
//   disabled — boolean, default false. Whether the field is disabled.
//   placeholder, name, required — set on the field.
//   default slot — the tags so far.
//   ...restProps — additional HTML attributes fall through to the root <div>.
//
// Syntax:
//   <TagInputDiv label="Add tag" v-model="text" @add="(tag) => tags.push(tag)">
//       <Tag v-for="tag in tags" :key="tag">{{ tag }}</Tag>
//   </TagInputDiv>
//
// Examples:
//   <!-- Tag input with add handler -->
//   <TagInputDiv label="Add skill" v-model="text" @add="(skill) => skills.push(skill)" />
//
// Keyboard:
//   - Enter: when the field has a non-empty trimmed value, emits add and clears the field (unless onadd returns false).
//     With no text it stays a normal Enter, which submits a surrounding form. Enter during
//     an IME composition confirms the composition, so it adds nothing.
//
// Accessibility:
//   - role="group" with :aria-label="label" names the tags and the field together
//   - :aria-label="label" names the text field
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses defineModel() for two-way binding on value
//   - Enter handler calls preventDefault to avoid form submission
//
// References:
//   - WAI-ARIA textbox role: https://www.w3.org/TR/wai-aria-1.2/#textbox

import { onMounted, ref, useAttrs, type InputHTMLAttributes } from "vue";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";
import { isTagEnter, offerTags, pasteTags, tagsIn } from "./tag-entry";

const props = withDefaults(
    defineProps<{
        /** Accessible label. */
        label?: string;
        /** Whether disabled. */
        disabled?: boolean;
        /** The field's placeholder. */
        placeholder?: string;
        /** The field's name. */
        name?: string;
        /** Whether the field is required. */
        required?: boolean;
        /**
         * More attributes for the inner `<input>` (id, autocomplete, maxlength, aria-describedby, inputmode; tasks.md P85-T9).
         */
        inputAttributes?: InputHTMLAttributes;
        /**
         * Splits text into tags, such as on commas and line breaks. With it, Enter adds every tag it returns, and a paste that
         * splits into more than one adds them all instead of inserting the text. Rejected tags stay in the field, each with the
         * separator that followed it, so a retry adds none twice (tasks.md P85-T9, P96-T64).
         */
        parse?: (text: string) => string[];
        /**
         * Called with the trimmed text before `add` is emitted. Return `false` to reject it (a duplicate, too long, not
         * allowed): the field then keeps the text instead of clearing, so the draft survives the rejection (tasks.md
         * P96-T16). An event cannot answer back, so a rejection needs this callback.
         */
        onadd?: (value: string) => void | boolean;
    }>(),
    {
        disabled: false,
        placeholder: undefined,
        name: undefined,
        required: false,
        inputAttributes: undefined,
        parse: undefined,
        onadd: undefined,
    },
);

warnMissingName(
    "TagInputDiv",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ add: [value: string] }>();

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | null>(null);
const initial = modelValue.value;
const takeReset = useFormReset(modelValue, field);
onMounted(() => {
    field.value!.defaultValue = initial;
});

function add(tag: string): boolean {
    const accepted = props.onadd?.(tag) !== false;
    emit("add", tag);
    return accepted;
}

function onkeydown(event: KeyboardEvent) {
    const input = event.currentTarget as HTMLInputElement;
    if (!isTagEnter(event, input)) return;
    const draft = input.value;
    const previous = modelValue.value;
    // Native reset precedes the model update. Keep the original separators
    // for parse, even though a text input strips line breaks.
    const reset = takeReset();
    const text = reset ? initial : previous;
    const tags = tagsIn(text, props.parse);
    if (tags.length === 0) {
        if (reset) modelValue.value = initial;
        return;
    }
    event.preventDefault();
    const rest = offerTags(text, tags, add);
    if (input.value !== draft || modelValue.value !== previous) return;
    // When the model already equals the result, Vue skips the DOM write.
    if (reset && previous === rest) input.value = rest;
    modelValue.value = rest;
}

function onpaste(event: ClipboardEvent) {
    const input = event.currentTarget as HTMLInputElement;
    if (pasteTags(event, input, props.parse, add)) {
        takeReset();
        modelValue.value = input.value;
    }
}
</script>

<template>
    <!-- TagInputDiv.vue -->
    <div
        class="tag-input-div"
        role="group"
        :aria-label="label || undefined"
    >
        <slot />
        <input
            class="tag-input-div-field"
            type="text"
            :aria-labelledby="label ? undefined : ($attrs['aria-labelledby'] as string | undefined)"
            :aria-label="label || undefined"
            ref="field"
            v-model="modelValue"
            :disabled="disabled"
            :placeholder="placeholder"
            :name="name"
            :required="required"
            v-bind="inputAttributes"
            @keydown="onkeydown"
            @paste="onpaste"
        />
    </div>
</template>
