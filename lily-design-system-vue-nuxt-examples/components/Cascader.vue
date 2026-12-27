<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, toRef, useAttrs } from "vue";
import { compositeAria } from "./composite-aria";
import { attachTreePopup, type TreeSelection } from "./widget-keys";
import { usePopoverState } from "./popover";
// Cascader component
//
// A multi-level dropdown for selecting a value from a hierarchy. The
// component renders a combobox container, a trigger button, and a panel
// for nested option lists. Consumers supply the hierarchy contents via the
// default slot.
//
// Props:
//   label       — string, REQUIRED. aria-label for the combobox.
//   expanded    — boolean, default false. Whether the panel is open.
//   disabled    — boolean, default false.
//   placeholder — string, optional. Text shown on the trigger when no value.
//   value       — string, optional. Display value on the trigger.
//   default slot — panel content (typically nested option lists).
//   emits click(event) — fired when the trigger button is clicked.
//
// Syntax:
//   <Cascader label="Region" :expanded="open" placeholder="Select…" @click="toggle">
//     <ul role="tree">…</ul>
//   </Cascader>
//
// Accessibility:
//   - role="combobox" on the container with aria-haspopup="tree"
//   - aria-expanded reflects panel visibility
//   - aria-label is REQUIRED
//
// Internationalization:
//   - All text content (label, value, placeholder) is consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label is required — non-optional in the interface
//
// References:
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
//   - Ant Design Cascader: https://ant.design/components/cascader

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label (REQUIRED). */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Whether the panel is open. */
        expanded?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
        /** Placeholder text on the trigger. */
        placeholder?: string;
        /** Display value on the trigger. */
        value?: string;
    }>(),
    {
        expanded: false,
        disabled: false,
        placeholder: undefined,
        value: undefined,
    },
);

const emit = defineEmits<{
    (e: "click", event: MouseEvent): void;
    (e: "update:expanded", open: boolean): void;
    (e: "select", selection: TreeSelection): void;
}>();
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, toRef(props, "expanded"));
const rootEl = shallowRef<HTMLElement | null>(null);
let detach: (() => void) | undefined;
onMounted(() => {
    detach = attachTreePopup(rootEl.value!, {
        exclusive: true,
        onOpen: (open) => emit("update:expanded", open),
        onSelect: (selection) => emit("select", selection),
    });
});
onBeforeUnmount(() => detach?.());

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- Cascader.vue -->
    <div
        ref="rootEl"
        class="cascader"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <button
            class="cascader-trigger"
            type="button"
            role="combobox"
            aria-haspopup="tree"
            :aria-expanded="expanded"
            :id="inputId"
            v-bind="aria().control"
            :disabled="disabled"
            @click="$emit('click', $event)"
        >
            {{ value || placeholder }}
        </button>
        <div
            class="cascader-panel"
            ref="panelEl"
            popover="manual"
        >
            <slot />
        </div>
    </div>
</template>
