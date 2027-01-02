<script setup lang="ts">
// Details component
//
// A disclosure widget that reveals or hides additional content on demand.
// Built on the native HTML <details> and <summary> elements, it provides
// progressive disclosure with built-in browser accessibility. Common use
// cases include FAQs, collapsible sections, and supplementary explanations.
//
// Props:
//   className — string, optional. CSS class name.
//   summary — string, required. Text displayed in the clickable summary toggle.
//   open — boolean, default false. Whether the details section is expanded; bindable.
//   default slot. Content revealed when expanded.
//   ...restProps — additional HTML attributes spread onto the <details> element.
//
// Syntax:
//   <Details summary="More info">Content here</Details>
//
// Examples:
//   <!-- Basic disclosure -->
//   <Details summary="More information">
//     <p>Additional details shown when expanded.</p>
//   </Details>
//
//   <!-- Two-way binding with parent state -->
//   <Details summary="Advanced options" v-model:open="showAdvanced">
//     <p>Configure advanced settings here.</p>
//   </Details>
//
// Keyboard:
//   - Enter: toggles the disclosure open/closed when <summary> is focused
//   - Space: toggles the disclosure open/closed when <summary> is focused
//
// Accessibility:
//   - Native <details>/<summary> provide built-in ARIA semantics
//   - Browser automatically exposes expanded/collapsed state to assistive technology
//   - No additional ARIA attributes needed
//
// Internationalization:
//   - The summary prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses defineModel() on open for two-way state synchronization
//   - Similar to Collapsible but uses a standards-based API
//
// References:
//   - MDN details element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details
//   - MDN summary element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/summary
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

import { onBeforeUnmount, onMounted, ref } from "vue";

import { keepOpenForPrint } from "./print-open";

const props = withDefaults(
    defineProps<{
        /** Text for the summary toggle. */
        summary: string;
        /** Open the disclosure while printing, and restore it afterwards. Default true. */
        printOpen?: boolean;
    }>(),
    { printOpen: true },
);

const open = defineModel<boolean>("open", { default: false });

// The person opens and closes it natively: say so, or v-model:open never hears of it.
function ontoggle(event: Event) {
    open.value = (event.target as HTMLDetailsElement).open;
}

const element = ref<HTMLDetailsElement | null>(null);
let stopPrinting: (() => void) | undefined;

// A printed page cannot open a closed disclosure: open it for print and close it again (P42-T9).
onMounted(() => {
    const target = element.value;
    if (!props.printOpen || !target) return;
    stopPrinting = keepOpenForPrint(() => [target]);
});
onBeforeUnmount(() => stopPrinting?.());
</script>

<template>
    <!-- Details.vue -->
    <details
        ref="element"
        class="details"
        :open="open"
        @toggle="ontoggle"
    >
        <summary>{{ summary }}</summary>
        <slot />
    </details>
</template>
