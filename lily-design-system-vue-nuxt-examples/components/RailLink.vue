<script setup lang="ts">
// RailLink component
//
// One native link in a rail-nav, the same element expanded and compact. The theme hides the label visually when the rail
// is compact; it stays the link's name and shows beside the icon on hover and keyboard focus.
//
// Slots: icon (decorative; initials are shown without it).

import { onBeforeUnmount, onMounted, shallowRef } from "vue";
import { warnMissingName } from "./dev-warning";
import { revealWhenCompact } from "./tooltip-trigger";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Where the link goes. */
        href: string;
        /** The destination's full name. */
        label: string;
        /** Short text shown as the icon when there is no icon. Decorative. */
        initials?: string;
        /** This is the current page. */
        current?: boolean;
    }>(),
    { initials: undefined, current: false },
);

warnMissingName("RailLink", props.label);

const link = shallowRef<HTMLAnchorElement | null>(null);
const tip = shallowRef<HTMLDivElement | null>(null);
let wired: { destroy(): void } | undefined;
onMounted(() => {
    if (link.value && tip.value) wired = revealWhenCompact(link.value, tip.value);
});
onBeforeUnmount(() => wired?.destroy());
</script>

<template>
    <!-- RailLink.vue -->
    <a
        ref="link"
        class="rail-link"
        :href="href"
        :aria-current="current ? 'page' : undefined"
        v-bind="$attrs"
    >
        <span
            class="rail-link-icon"
            aria-hidden="true"
        >
            <slot name="icon">{{ initials }}</slot>
        </span>
        <span class="rail-link-label">{{ label }}</span>
    </a>
    <div
        ref="tip"
        class="tooltip rail-link-tooltip"
        popover="manual"
        aria-hidden="true"
    >
        {{ label }}
    </div>
</template>
