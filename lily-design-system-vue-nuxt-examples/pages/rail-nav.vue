<script setup lang="ts">
// Rail navigation (tasks.md P70-T2): one destination list shown as an expanded sidebar, folded to icons, and on a narrow
// screen inside a Drawer. The application keeps the data, the breakpoint, the search and the open state; the rail keeps
// each link's name, revealed label and focus. e2e/rail-nav.spec.ts checks it in real browsers.
import { computed, nextTick, ref } from "vue";
import Button from "~/components/Button.vue";
import Drawer from "~/components/Drawer.vue";
import IconButton from "~/components/IconButton.vue";
import RailLink from "~/components/RailLink.vue";
import RailNav from "~/components/RailNav.vue";
import SearchInput from "~/components/SearchInput.vue";
import Tooltip from "~/components/Tooltip.vue";

type Destination = {
    href: string;
    label: string;
    icon?: string;
    initials?: string;
    current?: boolean;
};

// To add a destination, add one entry: it appears in all three layouts.
const destinations: Destination[] = [
    {
        href: "#roadmaps",
        label: "Roadmaps",
        icon: "M2 4l4-2 4 2 4-2v10l-4 2-4-2-4 2z",
        current: true,
    },
    { href: "#releases", label: "Releases", icon: "M8 2v8M5 7l3 3 3-3M3 13h10" },
    { href: "#feedback", label: "Feedback", icon: "M2 3h12v8H7l-3 3v-3H2z" },
    { href: "#team-settings", label: "Team settings", initials: "TS" },
];
const searchIcon = "M7 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10zM11 11l3 3";

const expanded = ref(true);
const drawerOpen = ref(false);
const query = ref("");

const matching = computed(() =>
    destinations.filter((d) =>
        d.label.toLocaleLowerCase().includes(query.value.toLocaleLowerCase()),
    ),
);

// One action: expand the rail, then put the caret in the field it now shows.
async function search() {
    expanded.value = true;
    await nextTick();
    document.getElementById("sidebar-search")?.focus();
}

function follow(event: MouseEvent) {
    // A link opened in a new tab or window leaves the drawer as it is.
    if (!event.metaKey && !event.ctrlKey && !event.shiftKey) drawerOpen.value = false;
}

useHead({ title: "Rail navigation — Lily Design System" });
</script>

<template>
    <main class="page-wrapper">
        <h1>Rail navigation</h1>
        <p>
            One list of destinations. On a wide screen it is a sidebar that folds to icons; folded,
            an icon shows its label on hover or keyboard focus. On a narrow screen the same list
            opens in a drawer.
        </p>

        <div class="rail-demo-menu">
            <Button @click="drawerOpen = true">Menu</Button>
        </div>

        <div class="rail-demo">
            <div class="rail-demo-sidebar">
                <RailNav
                    v-model:expanded="expanded"
                    label="Product"
                    expand-label="Expand navigation"
                    collapse-label="Collapse navigation"
                >
                    <template v-if="expanded">
                        <label
                            class="label"
                            for="sidebar-search"
                            >Search destinations</label
                        >
                        <SearchInput
                            id="sidebar-search"
                            v-model="query"
                            label="Search destinations"
                        />
                    </template>
                    <template v-else>
                        <IconButton
                            id="sidebar-search-button"
                            label="Search destinations"
                            @click="search"
                        >
                            <svg
                                viewBox="0 0 16 16"
                                width="1.25rem"
                                height="1.25rem"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.6"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                aria-hidden="true"
                            >
                                <path :d="searchIcon" />
                            </svg>
                        </IconButton>
                        <!-- The button is already named; the tooltip is for sighted users only. -->
                        <Tooltip
                            label="Search destinations"
                            trigger-id="sidebar-search-button"
                            aria-hidden="true"
                        />
                    </template>
                    <!-- Folded, there is no field to read the filter from, so every destination shows. -->
                    <ul>
                        <li
                            v-for="d in expanded ? matching : destinations"
                            :key="d.href"
                        >
                            <RailLink
                                :href="d.href"
                                :label="d.label"
                                :initials="d.initials"
                                :current="d.current"
                                @click="follow"
                            >
                                <template
                                    v-if="d.icon"
                                    #icon
                                >
                                    <svg
                                        viewBox="0 0 16 16"
                                        width="1.25rem"
                                        height="1.25rem"
                                        fill="none"
                                        stroke="currentColor"
                                        stroke-width="1.6"
                                        stroke-linecap="round"
                                        stroke-linejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path :d="d.icon" />
                                    </svg>
                                </template>
                            </RailLink>
                        </li>
                    </ul>
                </RailNav>
            </div>

            <div class="rail-demo-content">
                <section
                    v-for="d in destinations"
                    :id="d.href.slice(1)"
                    :key="d.href"
                >
                    <h2>{{ d.label }}</h2>
                    <p>The {{ d.label.toLocaleLowerCase() }} page would be here.</p>
                </section>
            </div>
        </div>

        <Drawer
            v-model:open="drawerOpen"
            label="Menu"
        >
            <Button @click="drawerOpen = false">Close</Button>
            <RailNav
                label="Product"
                :collapsible="false"
            >
                <label
                    class="label"
                    for="drawer-search"
                    >Search destinations</label
                >
                <SearchInput
                    id="drawer-search"
                    v-model="query"
                    label="Search destinations"
                />
                <ul>
                    <li
                        v-for="d in matching"
                        :key="d.href"
                    >
                        <RailLink
                            :href="d.href"
                            :label="d.label"
                            :initials="d.initials"
                            :current="d.current"
                            @click="follow"
                        >
                            <template
                                v-if="d.icon"
                                #icon
                            >
                                <svg
                                    viewBox="0 0 16 16"
                                    width="1.25rem"
                                    height="1.25rem"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.6"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                    aria-hidden="true"
                                >
                                    <path :d="d.icon" />
                                </svg>
                            </template>
                        </RailLink>
                    </li>
                </ul>
            </RailNav>
        </Drawer>
    </main>
</template>

<style>
/* The breakpoint is the application's. Narrow first: a menu button, no sidebar. */
.rail-demo-sidebar {
    display: none;
}

.rail-demo-content {
    min-inline-size: 0;
}

@media (min-width: 48rem) {
    .rail-demo-menu {
        display: none;
    }

    .rail-demo {
        display: flex;
        align-items: flex-start;
        gap: 1.5rem;
    }

    .rail-demo-sidebar {
        display: block;
        flex: 0 0 auto;
    }
}
</style>
