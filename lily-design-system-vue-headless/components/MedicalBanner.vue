<script setup lang="ts">
// MedicalBanner component
//
// A headless medical banner for displaying prominent medical information
// messages at the top of a page. Renders as a <div role="region"> with
// :aria-live="live", data-type for variants, and data-context="medical".
// Supports optional dismiss functionality.
//
// Props:
//   label — string, required. Accessible name via aria-label.
//   type — "info" | "success" | "warning" | "error", default "info".
//   dismissible — boolean, default false.
//   closeLabel — string, optional. Accessible label for dismiss button.
//   onclose — () => void, optional. Callback when dismissed.
//
// Events:
//   close — emitted on dismiss, with the onclose callback, so @close and :onclose both work.
//
// Syntax:
//   <MedicalBanner label="Patient alerts">content</MedicalBanner>
//
// Keyboard:
//   - Tab: Focus dismiss button (when dismissible)
//   - Enter/Space: Dismiss the banner
//
// Accessibility:
//   - role="region" for landmark identification
//   - :aria-live="live" for announcing content changes
//   - data-context="medical" for medical context
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling

import { ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        label: string;
        type?: "info" | "success" | "warning" | "error";
        dismissible?: boolean;
        closeLabel?: string;
        onclose?: () => void;
    }>(),
    {
        atomic: undefined,
        live: "polite",
        type: "info",
        dismissible: false,
        closeLabel: undefined,
    },
);

warnMissingName(
    "MedicalBanner",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{ close: [] }>();

const visible = ref(true);

function dismiss() {
    visible.value = false;
    props.onclose?.();
    emit("close");
}
</script>

<template>
    <!-- MedicalBanner.vue -->
    <div
        v-if="visible"
        class="medical-banner"
        role="region"
        :aria-live="live"
        :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
        :aria-label="label"
        :data-type="type"
        data-context="medical"
    >
        <slot />
        <button
            v-if="dismissible"
            type="button"
            :aria-label="closeLabel"
            @click="dismiss"
        ></button>
    </div>
</template>
