<script setup lang="ts">
// A list a person puts in order (tasks.md P77-T1 and P77-T2), ported from the SvelteKit reference. Each item has a "Move
// up" and a "Move down" button, so nothing needs dragging (WCAG 2.5.7). The page owns the list and reorders it; the item
// keeps focus on the pressed button, so pressing again keeps moving the same item. Because focus does not move, a screen
// reader does not re-read the item's place: the polite status line says it, in the page's own words.
// e2e/sortable-priorities.spec.ts checks it by keyboard alone.
import { ref } from "vue";

const topics = ref([
    "My new tablets",
    "Trouble sleeping",
    "Blood test results",
    "Pain in my knee",
    "A letter for work",
]);
const status = ref("");

function move(from: number, to: number) {
    const next = [...topics.value];
    const [topic] = next.splice(from, 1);
    next.splice(to, 0, topic);
    topics.value = next;
    status.value = `${topic} moved to position ${to + 1} of ${next.length}.`;
}
</script>

<template>
    <main class="page-wrapper">
        <BackLink href="/">Back to examples</BackLink>
        <h1>Put a list in order</h1>
        <p>
            Put what you want to talk about in order, most important first. Each topic has a button
            to move it up and a button to move it down. Focus stays on the button you press, so you
            can press it again.
        </p>

        <SortableList label="What you want to talk about, most important first">
            <SortableListItem
                v-for="(topic, index) in topics"
                :key="topic"
                :move-up-label="`Move ${topic} up`"
                :move-down-label="`Move ${topic} down`"
                :first="index === 0"
                :last="index === topics.length - 1"
                @move-up="move(index, index - 1)"
                @move-down="move(index, index + 1)"
            >
                <span class="sortable-priorities-topic">{{ topic }}</span>
            </SortableListItem>
        </SortableList>

        <p
            role="status"
            class="sortable-priorities-status"
        >
            {{ status }}
        </p>
    </main>
</template>
