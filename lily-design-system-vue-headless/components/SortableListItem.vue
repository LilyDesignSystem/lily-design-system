<script setup lang="ts">
// SortableListItem component (Vue)
//
// one item in a sortable list, with move up and move down buttons. Each button emits moveUp or moveDown; the consumer reorders its list. At an end the button that cannot
// move is aria-disabled, so it keeps focus, and does nothing. See components/sortable-list-item/AGENTS.md.

const props = withDefaults(
    defineProps<{
        /** The move-up button's name, naming the item. */
        moveUpLabel: string;
        /** The move-down button's name, naming the item. */
        moveDownLabel: string;
        /** The item is first: move up is aria-disabled. */
        first?: boolean;
        /** The item is last: move down is aria-disabled. */
        last?: boolean;
    }>(),
    { first: false, last: false },
);
const emit = defineEmits<{ (event: "moveUp"): void; (event: "moveDown"): void }>();

// Keep focus on the pressed button once the consumer's list has re-rendered. A keyed update can move this item's <li>,
// and Chromium then drops focus to <body>. The microtask runs straight after the framework's own update, so a repeated
// key press never lands on <body>; the timer covers a render that is scheduled later.
function keepFocus(button: HTMLElement): void {
    const restore = () => {
        if (button.isConnected && document.activeElement !== button) button.focus();
    };
    queueMicrotask(restore);
    setTimeout(restore, 0);
}

function move(event: MouseEvent, end: boolean, name: "moveUp" | "moveDown"): void {
    if (end) return;
    if (name === "moveUp") emit("moveUp");
    else emit("moveDown");
    keepFocus(event.currentTarget as HTMLElement);
}
</script>

<template>
    <!-- SortableListItem.vue -->
    <li class="sortable-list-item">
        <slot />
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
    </li>
</template>
