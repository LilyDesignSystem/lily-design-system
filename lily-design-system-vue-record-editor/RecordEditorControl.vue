<script setup lang="ts" generic="K extends string">
// RecordEditorControl — one field's control, or what the consumer draws for it. Internal to RecordEditorFields.
import { isInputKind, resolveAttributes, type RecordField } from "./record-draft";
import type { RecordEditorFieldSlots, RecordEditorView } from "./record-editor-view";

const props = defineProps<{ field: RecordField<K>; view: RecordEditorView<K> }>();
defineSlots<Pick<RecordEditorFieldSlots<K>, "custom">>();

const listed = (value: string) =>
    value === "" || (props.field.options ?? []).some((option) => option.value === value);

const change = (event: Event) =>
    props.view.draft.change(
        props.field.key,
        (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value,
    );

// An attribute given as a function is read again when its control takes focus: a date's `max` left open over
// midnight becomes the new today before the person picks.
function refreshAttributes(event: Event) {
    const element = event.currentTarget as HTMLElement;
    for (const [name, value] of Object.entries(props.field.attributes ?? {})) {
        if (typeof value !== "function") continue;
        const now = value();
        if (now === false) element.removeAttribute(name);
        else element.setAttribute(name, now === true ? "" : String(now));
    }
}
</script>

<!-- RecordEditorControl.vue -->
<template>
    <input
        v-if="field.kind === 'checkbox'"
        type="checkbox"
        :id="view.idOf(field.key)"
        :checked="view.snap.draft[field.key] === 'true'"
        :aria-describedby="view.describedBy(field)"
        :aria-invalid="view.inError(field) ? 'true' : undefined"
        v-bind="resolveAttributes(field.attributes)"
        @change="
            view.draft.change(field.key, ($event.target as HTMLInputElement).checked ? 'true' : '')
        "
        @focus="refreshAttributes"
    />
    <input
        v-else-if="isInputKind(field.kind)"
        class="record-editor-input"
        :type="field.kind"
        :step="field.kind === 'number' ? 'any' : undefined"
        :id="view.idOf(field.key)"
        :value="view.snap.draft[field.key]"
        :aria-describedby="view.describedBy(field)"
        :aria-invalid="view.inError(field) ? 'true' : undefined"
        v-bind="resolveAttributes(field.attributes)"
        @input="change"
        @focus="refreshAttributes"
    />
    <textarea
        v-else-if="field.kind === 'paragraph'"
        class="record-editor-textarea"
        :id="view.idOf(field.key)"
        :value="view.snap.draft[field.key]"
        :aria-describedby="view.describedBy(field)"
        :aria-invalid="view.inError(field) ? 'true' : undefined"
        v-bind="resolveAttributes(field.attributes)"
        @input="change"
        @focus="refreshAttributes"
    ></textarea>
    <select
        v-else-if="field.kind === 'choice'"
        class="record-editor-select"
        :id="view.idOf(field.key)"
        :value="view.snap.draft[field.key]"
        :aria-describedby="view.describedBy(field)"
        :aria-invalid="view.inError(field) ? 'true' : undefined"
        v-bind="resolveAttributes(field.attributes)"
        @change="change"
        @focus="refreshAttributes"
    >
        <option
            v-if="!listed(view.snap.draft[field.key])"
            :value="view.snap.draft[field.key]"
            data-unlisted=""
        >
            {{ field.unlistedLabel?.(view.snap.draft[field.key]) ?? view.snap.draft[field.key] }}
        </option>
        <option
            v-for="option in field.options ?? []"
            :key="option.value"
            :value="option.value"
            :disabled="option.disabled"
            :lang="option.lang"
        >
            {{ option.label }}
        </option>
    </select>
    <template v-else>
        <!-- Keyed, so starting over clears what the field holds but its value does not. -->
        <template
            v-for="start in [view.snap.start]"
            :key="start"
        >
            <slot
                name="custom"
                v-bind="view.customField(field)"
            />
        </template>
    </template>
</template>
