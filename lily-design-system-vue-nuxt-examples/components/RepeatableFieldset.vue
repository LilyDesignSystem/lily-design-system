<script setup lang="ts" generic="T">
// RepeatableFieldset: the "add another" pattern (tasks.md P29-T10): a <fieldset> holding one <fieldset> per item, each with a
// legend and a remove button, and an add button. The items are the consumer's; legends and labels come from functions of the
// item's number. Focus moves to the new item's first field on add, to the add button on remove. Props: RepeatableFieldset.md.
import { ref, watch } from "vue";
import { appendRow, rowChange, finishRowChange, type RowChange } from "./repeatable-focus";
import { warnMissingProp } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        legend: string;
        newItem: () => T;
        itemLegend: (number: number) => string;
        addLabel: string;
        removeLabel: (number: number) => string;
        min?: number;
        max?: number;
        addedLabel?: (number: number) => string;
        removedLabel?: (number: number) => string;
    }>(),
    { min: 0, max: undefined, addedLabel: undefined, removedLabel: undefined },
);
const items = defineModel<T[]>("items", { default: () => [] });
defineSlots<{ item(props: { item: T; index: number }): unknown }>();

warnMissingProp("RepeatableFieldset", "legend", props.legend, "the group needs a name.");
warnMissingProp("RepeatableFieldset", "addLabel", props.addLabel, "the add button needs words.");

const status = ref("");
const canAdd = () => props.max === undefined || items.value.length < props.max;
const canRemove = () => items.value.length > props.min;

// Focus waits for the parent to pass the new items back, so it runs after they render.
let pending: RowChange | undefined;
watch(
    () => items.value.length,
    () => {
        const change = pending;
        pending = undefined;
        if (!change || !finishRowChange(change)) return;
        const label = change.added ? props.addedLabel : props.removedLabel;
        status.value = label?.(change.index + 1) ?? "";
    },
    { flush: "post" },
);

function add(event: MouseEvent) {
    if (!canAdd()) return;
    const change = rowChange(event, items.value.length);
    if (!change) return;
    const next = appendRow(
        change,
        () => items.value,
        () => props.newItem(),
    );
    if (!next) return;
    pending = change;
    items.value = next;
}

function remove(event: MouseEvent, entry: T, index: number) {
    if (!canRemove() || !Object.is(items.value[index], entry)) return;
    const change = rowChange(event, items.value.length, index);
    if (!change) return;
    pending = change;
    items.value = items.value.filter((_, i) => i !== index);
}
</script>

<template>
    <!-- RepeatableFieldset.vue -->
    <fieldset
        class="repeatable-fieldset"
        :data-count="items.length"
    >
        <legend>{{ legend }}</legend>
        <fieldset
            v-for="(entry, index) in items"
            :key="index"
            class="repeatable-fieldset-item"
            tabindex="-1"
            :data-index="index"
        >
            <legend class="repeatable-fieldset-item-legend">{{ itemLegend(index + 1) }}</legend>
            <slot
                name="item"
                :item="entry"
                :index="index"
            />
            <button
                v-if="canRemove()"
                type="button"
                class="repeatable-fieldset-remove"
                @click="remove($event, entry, index)"
            >
                {{ removeLabel(index + 1) }}
            </button>
        </fieldset>
        <button
            type="button"
            class="repeatable-fieldset-add"
            :disabled="!canAdd()"
            @click="add"
        >
            {{ addLabel }}
        </button>
        <p
            v-if="addedLabel || removedLabel"
            class="repeatable-fieldset-status"
            role="status"
        >
            {{ status }}
        </p>
    </fieldset>
</template>
