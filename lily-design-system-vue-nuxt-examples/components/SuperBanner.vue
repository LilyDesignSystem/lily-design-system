<script setup lang="ts">
// SuperBanner component
//
// A high-priority page-level banner that interrupts the user with a
// system-wide message. Renders <div role="alert" :aria-live="live">
// so assistive tech announces it immediately.
//
// Optional dismissable mode renders a close <button> that emits
// 'dismiss' when activated; the consumer is responsible for removing
// the banner from the DOM (the component does not manage its own
// visibility).
//
// Props:
//   label        — string, optional. Accessible label override.
//   dismissable  — boolean, default false. Show a dismiss button.
//   dismissLabel — string, optional, no default. aria-label for the button.
//   default slot — banner content.
//
// Emits:
//   dismiss — fired when the dismiss button is clicked.
//
// Accessibility:
//   - role="alert" + :aria-live="live" announces the banner immediately
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Component does not own visibility state; consumer renders/unrenders
//
// References:
//   - WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert

withDefaults(
    defineProps<{
        /** aria-live politeness: "assertive" (default), or "polite" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Optional accessible label override. */
        label?: string;
        /** Show a dismiss button. */
        dismissable?: boolean;
        /** Accessible label for the dismiss button. */
        dismissLabel?: string;
    }>(),
    {
        atomic: undefined,
        live: "assertive",
        label: undefined,
        dismissable: false,
    },
);

const emit = defineEmits<{
    (e: "dismiss"): void;
}>();
</script>

<template>
    <!-- SuperBanner.vue -->
    <div
        class="super-banner"
        role="alert"
        :aria-live="live"
        :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
        :aria-label="label"
    >
        <slot />
        <button
            v-if="dismissable"
            type="button"
            class="super-banner-dismiss"
            :aria-label="dismissLabel"
            @click="emit('dismiss')"
        >
            ×
        </button>
    </div>
</template>
