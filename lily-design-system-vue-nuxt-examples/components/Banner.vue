<script setup lang="ts">
// Banner component
//
// A headless banner for displaying prominent messages at the top or bottom
// of an interface. Renders as a <div role="region"> with aria-live="polite"
// and data-type for consumer styling. Supports optional dismiss functionality
// with a close button. Commonly used for site announcements, cookie notices,
// session warnings, and maintenance alerts.
//
// Props:
//   className — string, optional. CSS class name.
//   type        — "info" | "success" | "warning" | "error", default "info".
//                 Semantic variant exposed as data-type.
//   dismissible — boolean, default false. Whether the banner can be dismissed.
//   onclose     — () => void, optional. Callback when the banner is dismissed.
//
// Events:
//   close — emitted on dismiss, with the onclose callback, so @close and :onclose both work.
//   closeLabel  — string, optional. Accessible label for the dismiss button
//                 (e.g., "Close banner" or "Dismiss").
//   children    — Snippet, required. The banner content.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Banner>Message</Banner>
//   <Banner dismissible close-label="Close" @close="handler">Message</Banner>
//
// Examples:
//   <!-- Simple info banner -->
//   <Banner>Important announcement here.</Banner>
//
//   <!-- Dismissible warning banner -->
//   <Banner type="warning" dismissible close-label="Dismiss"
//     @close="handleDismiss">
//     Your session will expire soon.
//   </Banner>
//
//   <!-- Error banner with custom attributes -->
//   <Banner type="error" data-testid="error-banner">
//     Service unavailable. Please try again later.
//   </Banner>
//
// Keyboard:
//   - Tab: Focus the dismiss button (when dismissible)
//   - Enter / Space: Activate the dismiss button
//
// Accessibility:
//   - role="region" for landmark identification
//   - aria-live="polite" for announcing content changes
//   - Dismiss button has aria-label from closeLabel prop
//   - data-type exposes variant for consumer styling
//
// Internationalization:
//   - All text comes through default slot and closeLabel prop
//   - No hardcoded strings; consumer provides dismiss button label
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Internal visible state tracks dismissal; removed from DOM when dismissed
//   - onclose callback fires after visibility is set to false
//   - Consumer provides close button content/icon via closeLabel
//   - data-type is for styling hooks, not semantics
//
// References:
//   - WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region

import { ref } from "vue";

const props = withDefaults(
    defineProps<{
        /** Accessible name for the region, via aria-label; a region with no name is not a landmark. */
        label?: string;
        /** aria-live politeness: "polite" (default) waits for a pause, "assertive" interrupts, "off" is silent. */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Banner variant for semantic meaning */
        type?: "info" | "success" | "warning" | "error";
        /** Whether the banner can be dismissed */
        dismissible?: boolean;
        /** Accessible label for the dismiss button */
        closeLabel?: string;
        /** Callback when the banner is dismissed */
        onclose?: () => void;
    }>(),
    {
        atomic: undefined,
        label: undefined,
        live: "polite",
        type: "info",
        dismissible: false,
        closeLabel: undefined,
    },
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
    <!-- Banner.vue -->
    <div
        v-if="visible"
        class="banner"
        role="region"
        :aria-live="live"
        :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
        :aria-label="label"
        :data-type="type"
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
