<script setup lang="ts">
// AccordionCheckbox component
//
// A compound disclosure widget that pairs a checkbox option with a
// revealable panel. The user sees a checkbox option; checking the box
// reveals an accordion panel of additional content beneath it. Multiple
// AccordionCheckbox instances stacked vertically form a list of
// independent toggleable options.
//
// Unlike Details, which uses a <summary> toggle, this component uses a
// real form control. The `checked` prop is the source of truth.
//
// Props:
//   label — string, required. Checkbox label text.
//   checked — boolean, default false. Whether the checkbox is checked
//             and the panel is revealed; bindable via v-model:checked.
//   id — string, optional. Base id for the checkbox/panel link;
//        auto-generated if not provided.
//   default slot — content shown when checked.
//
// Syntax:
//   <AccordionCheckbox label="Show options">…</AccordionCheckbox>
//
// Examples:
//   <AccordionCheckbox label="I have a follow-up question">
//     <textarea aria-label="Your question" />
//   </AccordionCheckbox>
//
//   <AccordionCheckbox label="Subscribe" v-model:checked="subscribe">
//     <p>Choose your topics below.</p>
//   </AccordionCheckbox>
//
// Keyboard:
//   - Tab: moves focus onto the checkbox
//   - Space: toggles the checkbox (native), revealing or hiding the panel
//
// Accessibility:
//   - aria-controls on the checkbox references the panel id
//   - aria-expanded on the checkbox reflects the checked state
//   - role="region" + aria-labelledby on the panel
//   - hidden attribute on the panel when unchecked
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses defineModel() on checked for two-way state synchronization
//   - Auto-generates a unique id so multiple instances do not collide
//
// References:
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
//   - MDN input type=checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox

import { computed, onMounted, ref, useAttrs, useId, watch } from "vue";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

const props = defineProps<{
    /** Checkbox label text. */
    label: string;
    /** Base id for the checkbox/panel link. */
    id?: string;
}>();

warnMissingName(
    "AccordionCheckbox",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const checked = defineModel<boolean>("checked", { default: false });
const field = ref<HTMLInputElement | null>(null);
const panel = ref<HTMLElement | null>(null);
useFormReset(checked, field);
// Give the browser the same starting point as the deferred model reset.
onMounted(() => {
    field.value!.defaultChecked = checked.value;
});
watch(checked, (open) => {
    const body = panel.value;
    if (!open && body?.contains((body.getRootNode() as Document | ShadowRoot).activeElement))
        field.value?.focus();
});

// useId, not Math.random: the server and the browser must agree on the id, or hydration breaks the label link.
const generatedId = useId();
const baseId = computed(() => props.id ?? `accordion-checkbox-${generatedId}`);
const checkboxId = computed(() => `${baseId.value}-checkbox`);
const panelId = computed(() => `${baseId.value}-panel`);
</script>

<template>
    <!-- AccordionCheckbox.vue -->
    <div class="accordion-checkbox">
        <input
            type="checkbox"
            class="accordion-checkbox-input"
            :id="checkboxId"
            :aria-controls="panelId"
            :aria-expanded="checked"
            ref="field"
            v-model="checked"
        />
        <label
            class="accordion-checkbox-label"
            :for="checkboxId"
        >
            {{ label }}
        </label>
        <div
            ref="panel"
            class="accordion-checkbox-panel"
            :id="panelId"
            role="region"
            :aria-labelledby="checkboxId"
            :hidden="!checked"
        >
            <slot />
        </div>
    </div>
</template>
