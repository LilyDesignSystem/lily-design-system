<script setup lang="ts">
// SortableListItem component (Vue)
//
// one item in a sortable list, with move up and move down buttons. Each button emits moveUp or moveDown (and, when their labels are given, moveFirst or moveLast); the consumer reorders its list. At an end the button that cannot
// move is aria-disabled, so it keeps focus, and does nothing. See components/sortable-list-item/AGENTS.md.

import { reportMove } from "./sortable-focus";

const props = withDefaults(
    defineProps<{
        /** The move-up button's name, naming the item. */
        moveUpLabel: string;
        /** The move-down button's name, naming the item. */
        moveDownLabel: string;
        /** The move-to-the-top button's name, such as "Move Milk to the top"; without it there is no such button. */
        moveFirstLabel?: string;
        /** The move-to-the-bottom button's name; without it there is no such button. */
        moveLastLabel?: string;
        /** The item is first: move up is aria-disabled. */
        first?: boolean;
        /** The item is last: move down is aria-disabled. */
        last?: boolean;
    }>(),
    { moveFirstLabel: undefined, moveLastLabel: undefined, first: false, last: false },
);
const emit = defineEmits<{
    (event: "moveUp"): void;
    (event: "moveDown"): void;
    (event: "moveFirst"): void;
    (event: "moveLast"): void;
}>();

function move(
    event: MouseEvent,
    end: boolean,
    name: "moveUp" | "moveDown" | "moveFirst" | "moveLast",
): void {
    if (end || event.defaultPrevented) return;
    reportMove(event.currentTarget as HTMLElement, () => {
        if (name === "moveUp") emit("moveUp");
        else if (name === "moveDown") emit("moveDown");
        else if (name === "moveFirst") emit("moveFirst");
        else emit("moveLast");
    });
}
</script>

<template>
    <!-- SortableListItem.vue -->
    <li class="sortable-list-item">
        <slot />
        <button
            v-if="props.moveFirstLabel"
            type="button"
            class="sortable-list-item-first"
            :aria-label="props.moveFirstLabel"
            :aria-disabled="props.first ? 'true' : undefined"
            @click="move($event, props.first, 'moveFirst')"
        >
            {{ props.moveFirstLabel }}
        </button>
        <button
            type="button"
            class="sortable-list-item-up"
            :aria-label="props.moveUpLabel"
            :aria-disabled="props.first ? 'true' : undefined"
            @click="move($event, props.first, 'moveUp')"
        >
            {{ props.moveUpLabel }}
        </button>
        <button
            type="button"
            class="sortable-list-item-down"
            :aria-label="props.moveDownLabel"
            :aria-disabled="props.last ? 'true' : undefined"
            @click="move($event, props.last, 'moveDown')"
        >
            {{ props.moveDownLabel }}
        </button>
        <button
            v-if="props.moveLastLabel"
            type="button"
            class="sortable-list-item-last"
            :aria-label="props.moveLastLabel"
            :aria-disabled="props.last ? 'true' : undefined"
            @click="move($event, props.last, 'moveLast')"
        >
            {{ props.moveLastLabel }}
        </button>
    </li>
</template>
