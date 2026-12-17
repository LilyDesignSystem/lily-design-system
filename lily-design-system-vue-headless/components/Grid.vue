<script setup lang="ts">
// Grid component
//
// A headless CSS Grid layout container with a configurable column count or
// arbitrary grid-template-columns string and a configurable gap. Equal-width
// columns use `repeat(N, minmax(0, 1fr))`; arbitrary string values are passed
// through unchanged. Useful for dashboards, image galleries, and cards.
//
// Props:
//   columns — number | string, default 12. When a number, generates equal
//             columns; when a string, used as grid-template-columns directly.
//   minColumnWidth — string, optional CSS length. When set, the template is
//             repeat(auto-fit, minmax(min(<W>, 100%), 1fr)) and wins over `columns`.
//   gap     — string, default "1rem".
//   inlineStyle — boolean, default true. When false, no style attribute is written: the layout is exposed as
//             data-columns, data-min-column-width and data-gap for the consumer's own stylesheet, so the
//             component renders under a Content Security Policy without 'unsafe-inline' styles.
//   default slot. Grid items.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <Grid :columns="3" gap="1rem">…</Grid>
//   <Grid columns="repeat(auto-fit, minmax(200px, 1fr))">…</Grid>
//
// Examples:
//   <!-- 3 equal columns -->
//   <Grid :columns="3">
//     <div>A</div>
//     <div>B</div>
//     <div>C</div>
//   </Grid>
//
//   <!-- Custom template -->
//   <Grid columns="repeat(auto-fit, minmax(200px, 1fr))">
//     <article>...</article>
//   </Grid>
//
// Keyboard: None — passive layout container.
//
// Accessibility:
//   - No ARIA role; transparent layout container
//   - data-columns exposed for CSS hooks
//
// Internationalization:
//   - No user-facing strings
//
// Claude rules:
//   - Headless: inline grid styles implement the documented behavior
//   - inlineStyle false: no style attribute at all; the same values go to data-* attributes instead
//
// References:
//   - MDN CSS Grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout

import { computed } from "vue";

const props = withDefaults(
    defineProps<{
        /** Number of columns or custom template string. */
        columns?: number | string;
        /** CSS length: fit as many columns as fit, each at least this wide. Wins over `columns`. */
        minColumnWidth?: string;
        /** Gap CSS value. */
        gap?: string;
        /** false: write no style attribute; expose the layout as data-* for the consumer's stylesheet (strict CSP). */
        inlineStyle?: boolean;
    }>(),
    {
        columns: 12,
        gap: "1rem",
        inlineStyle: true,
    },
);

const gridTemplateColumns = computed(() => {
    if (props.minColumnWidth) {
        return `repeat(auto-fit, minmax(min(${props.minColumnWidth}, 100%), 1fr))`;
    }
    if (typeof props.columns === "number") {
        return `repeat(${props.columns}, minmax(0, 1fr))`;
    }
    return props.columns;
});
</script>

<template>
    <!-- Grid.vue -->
    <div
        class="grid"
        :data-columns="columns"
        :data-min-column-width="minColumnWidth || undefined"
        :data-gap="inlineStyle ? undefined : gap"
        :style="
            inlineStyle
                ? {
                      display: 'grid',
                      gridTemplateColumns: gridTemplateColumns,
                      gap: gap,
                  }
                : undefined
        "
    >
        <slot />
    </div>
</template>
