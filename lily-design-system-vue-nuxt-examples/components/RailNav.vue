<script setup lang="ts">
// RailNav component
//
// A named navigation rail: expanded (icons and labels) or compact (icons only). The state is data-state for theme CSS.
//
// Props: label, expanded (v-model:expanded, default true), collapsible, expandLabel, collapseLabel.
// Slots: default (the list of rail links), icon (the fold button's, decorative).

import { onBeforeUnmount, shallowRef, useAttrs, watch } from "vue";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

const props = withDefaults(
    defineProps<{
        /** Accessible name of the navigation. */
        label: string;
        /** Whether to render the fold button. Set false where the rail never folds, such as inside a drawer. */
        collapsible?: boolean;
        /** The fold button's text while compact. */
        expandLabel?: string;
        /** The fold button's text while expanded. */
        collapseLabel?: string;
    }>(),
    { collapsible: true, expandLabel: undefined, collapseLabel: undefined },
);

/** Labels shown beside the icons. */
const expanded = defineModel<boolean>("expanded", { default: true });

warnMissingName("RailNav", props.label, useAttrs()["aria-labelledby"]);
if (props.collapsible) {
    const why = "The fold button has no name in that state (WCAG 4.1.2).";
    warnMissingProp("RailNav", "expandLabel", props.expandLabel, why);
    warnMissingProp("RailNav", "collapseLabel", props.collapseLabel, why);
}

const button = shallowRef<HTMLButtonElement | null>(null);
const tip = shallowRef<HTMLDivElement | null>(null);
let wired: { destroy(): void } | undefined;
watch(
    [button, tip],
    () => {
        wired?.destroy();
        wired = button.value && tip.value ? revealWhenCompact(button.value, tip.value) : undefined;
    },
    { flush: "post" },
);
onBeforeUnmount(() => wired?.destroy());
</script>

<template>
    <!-- RailNav.vue -->
    <nav
        class="rail-nav"
        :aria-label="label"
        :data-state="expanded ? 'expanded' : 'compact'"
    >
        <template v-if="collapsible">
            <button
                ref="button"
                type="button"
                class="rail-nav-toggle"
                @click="expanded = !expanded"
            >
                <span
                    v-if="$slots.icon"
                    class="rail-nav-toggle-icon"
                    aria-hidden="true"
                >
                    <slot name="icon" />
                </span>
                <span class="rail-nav-toggle-label">{{
                    expanded ? collapseLabel : expandLabel
                }}</span>
            </button>
            <div
                ref="tip"
                class="tooltip rail-nav-tooltip"
                popover="manual"
                aria-hidden="true"
            >
                {{ expanded ? collapseLabel : expandLabel }}
            </div>
        </template>
        <slot />
    </nav>
</template>
