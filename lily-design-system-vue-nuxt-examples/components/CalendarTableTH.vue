<script setup lang="ts">
import { nextSortDirection, type SortDirection } from "./table-sort";

// CalendarTableTH component
//
// A column header cell within a CalendarTable, rendered as a <th> element.
// Used inside a <CalendarTableRow> within <CalendarTableHead> to label the
// columns of the calendar grid (e.g. day-of-week labels).
//
// Props:
//   colspan — number, optional. Number of columns this header cell spans.
//   rowspan — number, optional. Number of rows this header cell spans.
//   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
//   default slot — header cell content.
//
// Accessibility:
//   - <th scope="col"> associates the header with its column for assistive tech
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a <tr> within a CalendarTable
//
// References:
//   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

const props = withDefaults(
    defineProps<{
        /** Number of columns this header cell spans. */
        colspan?: number;
        /** Number of rows this header cell spans. */
        rowspan?: number;
        /** Header scope. */
        scope?: "col" | "row" | "colgroup" | "rowgroup";
        /** How the column is sorted now; sets `aria-sort`. */
        sort?: SortDirection;
        /** Place in a multi-column sort, 1 first; sets `data-sort-order`. */
        sortOrder?: number;
        /** Makes the header a button; called with the direction asked for. Reorder your rows and pass it back as `sort`. Listen with `@sort`. */
        onSort?: (next: SortDirection) => void;
    }>(),
    {
        scope: "col",
        sort: undefined,
        sortOrder: undefined,
        onSort: undefined,
    },
);
</script>

<template>
    <!-- CalendarTableTH.vue -->
    <th
        class="calendar-table-th"
        :scope="scope"
        :colspan="colspan || undefined"
        :rowspan="rowspan || undefined"
        :aria-sort="props.sort ?? (props.onSort ? 'none' : undefined)"
        :data-sort-order="props.sortOrder"
    >
        <button
            v-if="props.onSort"
            type="button"
            class="calendar-table-th-sort-button"
            @click="props.onSort(nextSortDirection(props.sort))"
        >
            <slot />
        </button>
        <slot v-else />
    </th>
</template>
