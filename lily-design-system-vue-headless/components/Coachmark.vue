<script setup lang="ts">
import { shallowRef, toRef, useId } from "vue";
import { usePopoverState } from "./popover";
// Coachmark component
//
// An anchored popover that spotlights and explains a single feature.
// Renders a non-modal dialog with a heading, optional description, and a
// dismiss button. Title and description ids are generated for ARIA wiring.
//
// Props:
//   open          — boolean, default false. Whether the coachmark is visible.
//   title         — string, REQUIRED. Heading text.
//   description   — string, optional. Body text.
//   dismissLabel  — string, REQUIRED. Accessible label for the dismiss button.
//   emits dismiss(event) — dismiss click handler.
//
// Syntax:
//   <Coachmark :open="open" title="New feature"
//              description="Try this out."
//              dismiss-label="Dismiss"
//              @dismiss="open = false" />
//
// Accessibility:
//   - role="dialog", aria-modal="false"
//   - aria-labelledby points at the title
//   - aria-describedby points at the description (when provided)
//   - hidden attribute toggles visibility
//
// Internationalization:
//   - All visible and accessible text comes from props
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - title and dismissLabel are required

// useId, not Math.random: the server and the browser must agree on the ids, or hydration breaks the ARIA links.
const uid = useId();
const titleId = `coachmark-title-${uid}`;
const descId = `coachmark-desc-${uid}`;

// The caller's attributes are placed by hand, so their aria-describedby is added to the component's, not put in its place.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Whether the coachmark is visible. */
        open?: boolean;
        /** Heading text (REQUIRED). */
        title: string;
        /** Body text. */
        description?: string;
        /** Accessible label for the dismiss button (REQUIRED). */
        dismissLabel: string;
    }>(),
    {
        open: false,
        description: undefined,
    },
);

defineEmits<{
    (e: "dismiss", event: MouseEvent): void;
}>();
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, toRef(props, "open"));
</script>

<template>
    <!-- Coachmark.vue -->
    <div
        class="coachmark"
        role="dialog"
        aria-modal="false"
        :aria-labelledby="titleId"
        ref="panelEl"
        popover="manual"
        v-bind="$attrs"
        :aria-describedby="
            [description ? descId : undefined, $attrs['aria-describedby']]
                .filter(Boolean)
                .join(' ') || undefined
        "
    >
        <h2
            class="coachmark-title"
            :id="titleId"
        >
            {{ title }}
        </h2>
        <p
            v-if="description"
            class="coachmark-description"
            :id="descId"
        >
            {{ description }}
        </p>
        <button
            class="coachmark-dismiss"
            type="button"
            :aria-label="dismissLabel"
            @click="$emit('dismiss', $event)"
        >
            ×
        </button>
    </div>
</template>
