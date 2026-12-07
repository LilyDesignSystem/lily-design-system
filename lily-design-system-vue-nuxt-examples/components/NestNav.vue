<script setup lang="ts">
// NestNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The levels are NestList elements,
// each nested inside the NestListItem whose NestButton opens it. The behaviour is the shared controller in
// ./nest-nav.ts.
//
// Props:
//   label        -- string, required. Accessible name of the navigation.
//   v-model:path -- string[], default []. The open rows' values, top level first.
//   default slot -- the top-level NestList.

import { onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import { warnMissingName } from "./dev-warning";
import { nestController, type NestController } from "./nest-nav";

const props = defineProps<{
    /** Accessible name of the navigation. */
    label: string;
}>();

warnMissingName("NestNav", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

/** The values of the open rows, top level first. */
const path = defineModel<string[]>("path", { default: () => [] });

const nav = ref<HTMLElement | null>(null);
let controller: NestController | undefined;
onMounted(() => {
    controller = nestController(nav.value!, { onChange: (next) => (path.value = next) });
    controller.update(path.value);
});
watch(path, (next) => controller!.update(next), { deep: true, flush: "post" });
onBeforeUnmount(() => controller!.destroy());
</script>

<template>
    <!-- NestNav.vue -->
    <nav
        ref="nav"
        class="nest-nav"
        :aria-label="label"
    >
        <slot />
    </nav>
</template>
