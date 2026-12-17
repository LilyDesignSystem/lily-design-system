<script setup lang="ts">
// FlexStack component
//
// A headless flex layout container for stacking children vertically (column)
// or horizontally (row) with a consistent gap. Optional align-items and
// justify-content props expose the most common layout knobs without forcing
// the consumer to write custom CSS for everyday stack patterns.
//
// Props:
//   direction — "row" | "column", default "column".
//   gap       — string, default "1rem".
//   align     — string, optional. align-items value.
//   justify   — string, optional. justify-content value.
//   inlineStyle — boolean, default true. When false, no style attribute is written: the layout is exposed as
//             data-direction, data-gap, data-align and data-justify for the consumer's own stylesheet, so the
//             component renders under a Content Security Policy without 'unsafe-inline' styles.
//   default slot. Children to stack.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <FlexStack direction="row" gap="1rem">…</FlexStack>
//
// Examples:
//   <!-- Column stack with gap -->
//   <FlexStack gap="0.5rem">
//     <p>Item 1</p>
//     <p>Item 2</p>
//   </FlexStack>
//
//   <!-- Row stack centered -->
//   <FlexStack direction="row" align="center" justify="space-between">
//     <span>Left</span>
//     <span>Right</span>
//   </FlexStack>
//
// Keyboard: None — passive layout container.
//
// Accessibility:
//   - No ARIA role; transparent layout container
//   - data-direction exposed for CSS hooks
//
// Internationalization:
//   - No user-facing strings
//
// Claude rules:
//   - Headless: inline display: flex implements the documented behavior
//   - inlineStyle false: no style attribute at all; the same values go to data-* attributes instead
//
// References:
//   - MDN flexbox guide: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout

withDefaults(
    defineProps<{
        /** Flex direction. */
        direction?: "row" | "column";
        /** Gap CSS value. */
        gap?: string;
        /** align-items value. */
        align?: string;
        /** justify-content value. */
        justify?: string;
        /** false: write no style attribute; expose the layout as data-* for the consumer's stylesheet (strict CSP). */
        inlineStyle?: boolean;
    }>(),
    {
        direction: "column",
        gap: "1rem",
        align: undefined,
        justify: undefined,
        inlineStyle: true,
    },
);
</script>

<template>
    <!-- FlexStack.vue -->
    <div
        class="flex-stack"
        :data-direction="direction"
        :data-gap="inlineStyle ? undefined : gap"
        :data-align="inlineStyle ? undefined : align || undefined"
        :data-justify="inlineStyle ? undefined : justify || undefined"
        :style="
            inlineStyle
                ? {
                      display: 'flex',
                      flexDirection: direction,
                      gap: gap,
                      alignItems: align,
                      justifyContent: justify,
                  }
                : undefined
        "
    >
        <slot />
    </div>
</template>
