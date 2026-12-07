<script setup lang="ts">
// One level of the /tree-nav handbook (tasks.md P70-T2), rendering itself for the level below.
import TreeLink from "~/components/TreeLink.vue";
import TreeListItem from "~/components/TreeListItem.vue";

export type HandbookPage = { id: string; label: string; children?: HandbookPage[] };

defineProps<{ pages: HandbookPage[]; current: string; open: Record<string, boolean> }>();
const emit = defineEmits<{ toggle: [id: string, value: boolean]; select: [id: string] }>();

// Enter or Space on an item clicks it (TreeList); a click on the item itself follows its own link.
function follow(event: MouseEvent) {
    const item = event.currentTarget as HTMLElement;
    if (event.target === item) item.querySelector<HTMLElement>(":scope > .tree-link")?.click();
}
</script>

<template>
    <!-- Each item is named by its own link (aria-labelledby), not by the pages nested inside it. -->
    <TreeListItem
        v-for="p in pages"
        :key="p.id"
        :aria-labelledby="`tree-nav-demo-${p.id}`"
        :expanded="p.children ? (open[p.id] ?? false) : undefined"
        :tabindex="p.id === current ? 0 : -1"
        @update:expanded="(v: boolean) => emit('toggle', p.id, v)"
        @click="follow"
    >
        <!-- A pointer affordance only: the keyboard opens a branch with the arrows, and aria-expanded says it. -->
        <span
            v-if="p.children"
            class="tree-nav-demo-toggle"
            aria-hidden="true"
            @click.stop="emit('toggle', p.id, !open[p.id])"
        >
            <svg
                viewBox="0 0 16 16"
                width="1rem"
                height="1rem"
                fill="none"
                stroke="currentColor"
                stroke-width="1.6"
                stroke-linecap="round"
                stroke-linejoin="round"
            >
                <path d="M6 3l5 5-5 5" />
            </svg>
        </span>
        <!-- The item is the Tab stop, so its link is reached through the item, not by Tab. -->
        <TreeLink
            :id="`tree-nav-demo-${p.id}`"
            :href="`#${p.id}`"
            tabindex="-1"
            :aria-current="p.id === current ? 'page' : undefined"
            @click="emit('select', p.id)"
            >{{ p.label }}</TreeLink
        >
        <ol
            v-if="p.children"
            class="tree-list"
            role="group"
            :hidden="!open[p.id]"
        >
            <TreeNavDemoBranch
                :pages="p.children"
                :current="current"
                :open="open"
                @toggle="(id: string, v: boolean) => emit('toggle', id, v)"
                @select="(id: string) => emit('select', id)"
            />
        </ol>
    </TreeListItem>
</template>
