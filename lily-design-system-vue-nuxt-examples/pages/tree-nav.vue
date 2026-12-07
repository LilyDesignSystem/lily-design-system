<script setup lang="ts">
// Tree navigation (tasks.md P70-T2): a handbook's sections as a WAI-ARIA tree inside a navigation landmark. One Tab stop,
// the current page; arrows move, open and close; Enter or Space follows the item's link; type a letter to jump.
// e2e/tree-nav.spec.ts checks it in a real browser.
import { computed, reactive, ref } from "vue";
import TreeList from "~/components/TreeList.vue";
import TreeNav from "~/components/TreeNav.vue";
import TreeNavDemoBranch, { type HandbookPage } from "~/lib/TreeNavDemoBranch.vue";

// To add a page, add one entry; a page with children is a branch.
const pages: HandbookPage[] = [
    {
        id: "getting-started",
        label: "Getting started",
        children: [
            { id: "registering", label: "Registering" },
            { id: "first-appointment", label: "Your first appointment" },
        ],
    },
    {
        id: "clinics",
        label: "Clinics",
        children: [
            {
                id: "physiotherapy",
                label: "Physiotherapy",
                children: [
                    { id: "referrals", label: "Referrals" },
                    { id: "exercises", label: "Exercises at home" },
                ],
            },
            { id: "dietetics", label: "Dietetics" },
        ],
    },
    { id: "accessibility", label: "Accessibility" },
    { id: "contact-us", label: "Contact us" },
];

function find(
    list: HandbookPage[],
    id: string,
    trail: HandbookPage[] = [],
): HandbookPage[] | undefined {
    for (const p of list) {
        if (p.id === id) return [...trail, p];
        const found = p.children && find(p.children, id, [...trail, p]);
        if (found) return found;
    }
}

const current = ref("first-appointment");
// The branches on the way to the current page start open; the rest start closed.
const open = reactive<Record<string, boolean>>(
    Object.fromEntries((find(pages, "first-appointment") ?? []).map((p) => [p.id, true])),
);
const trail = computed(() => find(pages, current.value) ?? []);

useHead({ title: "Tree navigation — Lily Design System" });
</script>

<template>
    <main class="page-wrapper">
        <h1>Tree navigation</h1>
        <p>
            A handbook's pages as a tree. Tab reaches the current page; the up and down arrows move
            between the pages shown, right opens a section and left closes it, and Enter follows the
            link.
        </p>
        <div class="tree-nav-demo">
            <TreeNav label="Handbook">
                <TreeList label="Handbook pages">
                    <TreeNavDemoBranch
                        :pages="pages"
                        :current="current"
                        :open="open"
                        @toggle="(id: string, v: boolean) => (open[id] = v)"
                        @select="(id: string) => (current = id)"
                    />
                </TreeList>
            </TreeNav>
            <section
                class="tree-nav-demo-content"
                aria-labelledby="tree-nav-demo-heading"
            >
                <h2 id="tree-nav-demo-heading">{{ trail.at(-1)?.label }}</h2>
                <p>In: {{ trail.map((p) => p.label).join(" › ") }}</p>
                <p>The page would be here.</p>
            </section>
        </div>
    </main>
</template>

<style>
/* The breakpoint is the application's. Narrow first: the tree above the page. */
.tree-nav-demo {
    display: grid;
    gap: 1.5rem;
}

@media (min-width: 48rem) {
    .tree-nav-demo {
        grid-template-columns: minmax(12rem, 18rem) minmax(0, 1fr);
        align-items: start;
    }
}

.tree-nav-demo [role="treeitem"] {
    display: block;
    padding-block: 0.25rem;
}

/* Leaves line up with branch labels, past the toggle's width. */
.tree-nav-demo [role="treeitem"]:not([aria-expanded]) > .tree-link {
    margin-inline-start: 1.5rem;
}

.tree-nav-demo .tree-link {
    display: inline-block;
    min-block-size: 1.5rem;
}

.tree-nav-demo .tree-link[aria-current="page"] {
    font-weight: bold;
}

.tree-nav-demo-toggle {
    display: inline-flex;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}

.tree-nav-demo-toggle svg {
    transition: rotate 0.15s;
}

.tree-nav-demo [aria-expanded="true"] > .tree-nav-demo-toggle svg {
    rotate: 90deg;
}

.tree-nav-demo :dir(rtl) .tree-nav-demo-toggle svg {
    scale: -1 1;
}

@media (prefers-reduced-motion: reduce) {
    .tree-nav-demo-toggle svg {
        transition: none;
    }
}
</style>
