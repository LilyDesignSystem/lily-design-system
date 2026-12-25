<script setup lang="ts">
// ChatComposer component
//
// A headless chat input form: a <textarea> that grows with its content (rows from the number of lines, clamped between minRows and maxRows) and ONE button that is "send" normally and turns into "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter while an IME composition is in progress does nothing. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does, in its send handler), never animates, and carries no strings: the textarea name, the send word and the stop word are required props. Models, attachments and menus are consumer composition (put them in the default slot, rendered before the textarea).
//
// Props: label, sendLabel, stopLabel (required strings), placeholder, name, minRows (1), maxRows (8),
// busy, disabled. v-model: the text. Emits: send(value), stop. Default slot: before the textarea.
// Keyboard: Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored.

import { computed, onMounted, ref } from "vue";
import { composerEnter, syncComposerSend } from "./composer-enter";
import { useFormReset } from "./form-reset";

const props = withDefaults(
    defineProps<{
        /** Accessible name of the textarea. */
        label: string;
        /** Word for the send button. */
        sendLabel: string;
        /** Word for the stop button. */
        stopLabel: string;
        placeholder?: string;
        name?: string;
        minRows?: number;
        maxRows?: number;
        /** A reply is in progress. */
        busy?: boolean;
        disabled?: boolean;
    }>(),
    {
        placeholder: undefined,
        name: undefined,
        minRows: 1,
        maxRows: 8,
        busy: false,
        disabled: false,
    },
);

const emit = defineEmits<{ submit: [event: SubmitEvent]; send: [value: string]; stop: [] }>();
const value = defineModel<string>({ default: "" });
const valueField = ref<HTMLTextAreaElement | null>(null);
const reset = useFormReset(value, valueField);
// Let the browser restore the same draft before the deferred model update.
onMounted(() => {
    valueField.value!.defaultValue = value.value;
});

const empty = computed(() => value.value.trim() === "");
const rows = computed(() =>
    Math.min(props.maxRows, Math.max(props.minRows, value.value.split("\n").length)),
);

const button = ref<HTMLButtonElement | null>(null);

function onSubmit(event: SubmitEvent) {
    emit("submit", event);
    if (event.defaultPrevented) return;
    event.preventDefault();
    const field = valueField.value!;
    if (props.disabled || props.busy || !field.value.trim() || field.matches(":disabled")) return;
    emit("send", field.value);
}

function onKeydown(event: KeyboardEvent) {
    const field = event.currentTarget as HTMLTextAreaElement;
    if (event.key === "Enter" && reset.flush()) syncComposerSend(field, button.value);
    composerEnter(event, field, button.value);
}

function onClick(event: MouseEvent) {
    if (props.busy && !event.defaultPrevented && !button.value?.matches(":disabled")) emit("stop");
}
</script>

<template>
    <!-- ChatComposer.vue -->
    <form
        class="chat-composer"
        @submit="onSubmit"
    >
        <slot />
        <textarea
            class="chat-composer-input"
            :aria-label="label"
            ref="valueField"
            v-model="value"
            :rows="rows"
            :placeholder="placeholder"
            :name="name"
            :disabled="disabled"
            @input="syncComposerSend($event.currentTarget as HTMLTextAreaElement, button)"
            @keydown="onKeydown"
        ></textarea>
        <button
            ref="button"
            class="chat-composer-button"
            :type="busy ? 'button' : 'submit'"
            :data-state="busy ? 'stop' : 'send'"
            :disabled="disabled || (!busy && empty)"
            @click="onClick"
        >
            <span class="chat-composer-button-label">{{ busy ? stopLabel : sendLabel }}</span>
        </button>
    </form>
</template>
