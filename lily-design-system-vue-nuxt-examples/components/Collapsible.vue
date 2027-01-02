<script setup lang="ts">
// Collapsible component
//
// A headless collapsible disclosure component built on native HTML <details> and
// <summary> elements. Users click the summary text to expand or collapse the
// content section. The open prop is bindable, enabling parent components to
// programmatically control or observe the expanded/collapsed state. Commonly used
// for FAQ sections, advanced settings, and progressive disclosure patterns.
//
// Props:
//   className — string, optional. CSS class name.
//   summary — string, required. The clickable summary text shown as the toggle trigger.
//   open — boolean, default false. Whether the content is expanded; bindable for two-way control.
//   default slot. The collapsible content revealed when expanded.
//   ...restProps — additional HTML attributes spread onto the <details>.
//
// Syntax:
//   <Collapsible summary="More info">Content here</Collapsible>
//
// Examples:
//   <!-- Bindable open state for external control -->
//   <Collapsible summary="Advanced settings" v-model:open="showAdvanced">
//     <p>Advanced configuration options here.</p>
//   </Collapsible>
//
// Keyboard:
//   - Enter: Toggle the disclosure open/closed (handled natively by <summary>)
//   - Space: Toggle the disclosure open/closed (handled natively by <summary>)
//
// Accessibility:
//   - Native <details>/<summary> elements provide built-in expanded/collapsed state announcements
//   - No custom ARIA attributes needed; the browser handles all screen reader semantics
//
// Internationalization:
//   - The summary prop provides the toggle label; no hardcoded strings
//   - All content is provided through the default slot
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses native <details>/<summary> — do not replace with custom ARIA disclosure
//   - The open prop uses defineModel() for two-way binding with v-model:open
//
// References:
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

defineProps<{
    /** The clickable summary text; or use the summary slot for a heading, chevron and state badge (tasks.md P85-T7).
        Put actions beside it outside the collapsible, never in the summary, so pressing them never toggles it. */
    summary?: string;
}>();

const open = defineModel<boolean>("open", { default: false });

// The person opens and closes it natively: say so, or v-model:open never hears of it.
function ontoggle(event: Event) {
    open.value = (event.target as HTMLDetailsElement).open;
}
</script>

<template>
    <!-- Collapsible.vue -->
    <details
        class="collapsible"
        :open="open"
        @toggle="ontoggle"
    >
        <summary>
            <slot name="summary">{{ summary }}</slot>
        </summary>
        <slot />
    </details>
</template>
