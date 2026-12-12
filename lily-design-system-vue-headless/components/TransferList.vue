<script setup lang="ts">
// TransferList component
//
// A dual list box for moving items between two lists. Renders a
// role="group" container with two <section> sub-regions (source and
// target) and an optional actions area between them. Consumers supply
// each region's content through named slots.
//
// Props:
//   label       — string, REQUIRED. aria-label for the group.
//   sourceLabel — string, REQUIRED. aria-label heading for the source list.
//   targetLabel — string, REQUIRED. aria-label heading for the target list.
//   slot source  — REQUIRED. Source list content (typically a Listbox).
//   slot target  — REQUIRED. Target list content (typically a Listbox).
//   slot actions — optional. Action buttons between the two lists.
//
// Syntax:
//   <TransferList label="Move items" source-label="Available" target-label="Selected">
//     <template #source><ul role="listbox">…</ul></template>
//     <template #actions><button>→</button></template>
//     <template #target><ul role="listbox">…</ul></template>
//   </TransferList>
//
// Accessibility:
//   - role="group" on the container with aria-label
//   - Each list region uses a <section> with its own aria-label
//   - Mark each move button data-transfer-to="target" or "source": focus stays on it while it still has work, and follows
//     the items into that list when the move leaves it disabled (P75-T6)
//
// Internationalization:
//   - All text content is consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label, sourceLabel, targetLabel are required — non-optional in the interface
//
// References:
//   - WAI-ARIA Authoring Practices: https://www.w3.org/WAI/ARIA/apg/
//   - Ant Design Transfer: https://ant.design/components/transfer

import { useSlots } from "vue";

withDefaults(
    defineProps<{
        /** Group aria-label (REQUIRED). */
        label: string;
        /** Source section aria-label (REQUIRED). */
        sourceLabel: string;
        /** Target section aria-label (REQUIRED). */
        targetLabel: string;
    }>(),
    {},
);

const slots = useSlots();

// Focus after a move (tasks.md P75-T6). A consumer's move button marked data-transfer-to="target" or "source" keeps focus
// while it still has work. When the move leaves it disabled, aria-disabled or gone, focus would fall to the page, so it
// follows the items into that list: its listbox, else its first focusable element.
function followMove(root: HTMLElement, event: Event): void {
    const button = (event.target as Element | null)?.closest?.(
        "[data-transfer-to]",
    ) as HTMLElement | null;
    if (!button || !root.contains(button)) return;
    const side = button.getAttribute("data-transfer-to") === "source" ? "source" : "target";
    setTimeout(() => {
        const done =
            !button.isConnected ||
            (button as HTMLButtonElement).disabled ||
            button.getAttribute("aria-disabled") === "true";
        if (!done) return;
        const active = document.activeElement;
        if (active && active !== document.body && active !== button && root.contains(active))
            return;
        const list = root.querySelector(`.transfer-list-${side}`);
        const next = list?.querySelector<HTMLElement>(
            '[role="listbox"], [tabindex="0"], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]',
        );
        next?.focus();
    }, 0);
}

const onClick = (event: MouseEvent) => followMove(event.currentTarget as HTMLElement, event);
</script>

<template>
    <!-- TransferList.vue -->
    <div
        class="transfer-list"
        role="group"
        :aria-label="label"
        @click="onClick"
    >
        <section
            class="transfer-list-source"
            :aria-label="sourceLabel"
        >
            <slot name="source" />
        </section>
        <div
            v-if="slots.actions"
            class="transfer-list-actions"
        >
            <slot name="actions" />
        </div>
        <section
            class="transfer-list-target"
            :aria-label="targetLabel"
        >
            <slot name="target" />
        </section>
    </div>
</template>
