<script setup lang="ts">
// BodyMap: marking regions of the body on a consumer-supplied drawing (spec/healthcare-ui item 11). A fieldset named by
// its legend; the drawing (default slot) is aria-hidden; every region is a real checkbox in a list, which submits with
// the form, and a click on a shape marked data-region toggles it. v-model:selected. Props: BodyMap.md.
import { ref, useAttrs, watchPostEffect } from "vue";
import { clickedRegion, markRegions, toggleRegion, restoreRegions } from "./body-map-selection";
import { useFormResetOf } from "./form-reset";
import { warnMissingName } from "./dev-warning";

const props = defineProps<{
    /** The question, rendered as the legend. */
    label: string;
    regions: { id: string; label: string }[];
    /** The checkboxes' form name. */
    name?: string;
    form?: string;
}>();
const selected = defineModel<string[]>("selected", { default: () => [] });
warnMissingName("BodyMap", props.label, useAttrs()["aria-labelledby"]);

const figure = ref<HTMLDivElement | null>(null);

const root = ref<HTMLFieldSetElement | null>(null);
const initial = [...selected.value];
const takeReset = useFormResetOf(root, () => {
    selected.value = [...initial];
    restoreRegions(root.value, initial);
});

function toggle(id: string) {
    const reset = takeReset();
    const next = toggleRegion(reset ? initial : selected.value, id);
    if (reset) restoreRegions(root.value, next);
    selected.value = next;
}

function onFigureClick(event: MouseEvent) {
    const id = clickedRegion(event, props.regions);
    if (id) toggle(id);
}

watchPostEffect((cleanup) => {
    if (figure.value) cleanup(markRegions(figure.value, selected.value));
});
</script>

<template>
    <!-- BodyMap.vue -->
    <fieldset
        ref="root"
        class="body-map"
        :form="form"
    >
        <legend class="body-map-legend">{{ label }}</legend>
        <div
            v-if="$slots.default"
            ref="figure"
            class="body-map-figure"
            aria-hidden="true"
            @click="onFigureClick"
        >
            <slot />
        </div>
        <ul class="body-map-regions">
            <li
                v-for="region in regions"
                :key="region.id"
            >
                <label class="body-map-region"
                    ><input
                        type="checkbox"
                        :name="name"
                        :form="form"
                        :defaultChecked="initial.includes(region.id)"
                        :value="region.id"
                        :checked="selected.includes(region.id)"
                        @change="toggle(region.id)"
                    />
                    {{ region.label }}</label
                >
            </li>
        </ul>
    </fieldset>
</template>
