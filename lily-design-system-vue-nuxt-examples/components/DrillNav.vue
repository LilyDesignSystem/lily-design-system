<script setup lang="ts">
// DrillNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The levels are DrillList elements,
// each nested inside the DrillListItem whose DrillButton opens it. The behaviour is the shared controller in
// ./drill-nav.ts.
//
// Props:
//   label        -- string, required. Accessible name of the navigation.
//   v-model:path -- string[], default []. The open rows' values, top level first.
//   default slot -- the top-level DrillList.

import { onBeforeUnmount, onMounted, ref, useAttrs, watch } from "vue";
import { warnMissingName } from "./dev-warning";
import { drillController, type DrillController } from "./drill-nav";

const props = defineProps<{
    /** Accessible name of the navigation. */
    label: string;
}>();

warnMissingName("DrillNav", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

/** The values of the open rows, top level first. */
const path = defineModel<string[]>("path", { default: () => [] });

const nav = ref<HTMLElement | null>(null);
let controller: DrillController | undefined;
onMounted(() => {
    controller = drillController(nav.value!, { onChange: (next) => (path.value = next) });
    controller.update(path.value);
});
watch(path, (next) => controller!.update(next), { deep: true, flush: "post" });
onBeforeUnmount(() => controller!.destroy());
</script>

<template>
    <!-- DrillNav.vue -->
    <nav
        ref="nav"
        class="drill-nav"
        :aria-label="label"
    >
        <slot />
    </nav>
</template>
