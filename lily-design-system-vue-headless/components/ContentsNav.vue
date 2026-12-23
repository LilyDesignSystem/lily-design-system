<script lang="ts">
import { startScrollspy } from "./contents-nav-spy";
export {
    activeSectionIndex,
    contentsLinkId,
    contentsLinks,
    contentsTarget,
    startScrollspy,
    type ScrollspyOptions,
} from "./contents-nav-spy";
</script>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from "vue";

const props = withDefaults(
    defineProps<{
        label: string;
        /** Scrollspy: mark the link of the section currently in view. */
        spy?: boolean;
        /** Activation line, px below the top of `root`; set to a fixed header's height. */
        offset?: number;
        /** A scrolling element other than the viewport. */
        root?: HTMLElement | null;
        /** The aria-current token set on the active link. */
        current?: string;
    }>(),
    { spy: false, offset: 0, root: null, current: "true" },
);

/** The id of the section currently in view (spy only). */
const active = defineModel<string>("active", { default: "" });

const navEl = ref<HTMLElement | null>(null);
let stop: (() => void) | null = null;

function restart(): void {
    stop?.();
    stop = null;
    if (!props.spy || !navEl.value) {
        active.value = "";
        return;
    }
    stop = startScrollspy(navEl.value, {
        offset: props.offset,
        root: props.root,
        current: props.current,
        onClear: () => {
            active.value = "";
        },
        onChange: (id) => {
            active.value = id;
        },
    });
}

onMounted(restart);
watch(() => [props.spy, props.offset, props.root, props.current], restart);
onBeforeUnmount(() => stop?.());
</script>

<template>
    <!-- ContentsNav.vue -->
    <nav
        ref="navEl"
        class="contents-nav"
        :aria-label="label"
    >
        <slot />
    </nav>
</template>
