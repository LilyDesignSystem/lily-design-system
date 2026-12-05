<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, useAttrs } from "vue";
import { usePopoverState } from "./popover";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { tooltipTrigger, type TooltipTriggerController } from "./tooltip-trigger";
// Tooltip component
//
// A headless tooltip that displays brief, contextual information when made
// visible. Uses role="tooltip" for semantic identification and is designed
// to be linked to a trigger element via aria-describedby, providing
// supplementary text that screen readers can announce. Tooltips are used to
// clarify the function or meaning of elements without cluttering the interface.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. The tooltip text content.
//   visible — boolean, default false. Bindable boolean controlling visibility.
//   id — string, default undefined. Optional id for aria-describedby linking to trigger element.
//   ...restProps — additional HTML attributes spread onto the tooltip <div>.
//
// Syntax:
//   <Tooltip id="tip" label="Additional info" v-model:visible={showTip} />
//
// Examples:
//   <!-- Tooltip linked to a trigger button -->
//   <button aria-describedby="tip"
//     onmouseenter={() => showTip = true}
//     onmouseleave={() => showTip = false}>Hover me</button>
//   <Tooltip id="tip" label="Additional info" v-model:visible={showTip} />
//
// Keyboard:
//   - Escape: consumer should hide the tooltip (not built into the component)
//   - Tooltip itself does not receive focus; it describes another element
//
// Accessibility:
//   - role="tooltip" identifies the element as a tooltip popup
//   - id enables aria-describedby linking to the trigger element
//   - Conditionally rendered: fully removed from DOM when not visible
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses {#if visible} for conditional rendering
//   - Consumer manages visibility (hover, focus, etc.)
//
// References:
//   - WAI-ARIA Tooltip Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tooltip/
//   - MDN aria-describedby: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-describedby

const props = withDefaults(
    defineProps<{
        /** Tooltip text content. */
        label: string;
        /** Optional id for aria-describedby linking. */
        id?: string;
        /** Id of the trigger. When set, the tooltip shows on its hover and keyboard focus, and Escape dismisses it. */
        triggerId?: string;
    }>(),
    {
        id: undefined,
        triggerId: undefined,
    },
);

warnMissingName("Tooltip", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const visible = defineModel<boolean>("visible", { default: false });
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, visible);

let controller: TooltipTriggerController | undefined;
onMounted(() => {
    if (!props.triggerId || !panelEl.value) return;
    const trigger = document.getElementById(props.triggerId);
    if (!trigger) {
        warnMissingProp(
            "Tooltip",
            "trigger element",
            undefined,
            `Nothing has the id "${props.triggerId}", so it never shows.`,
        );
        return;
    }
    controller = tooltipTrigger(trigger, panelEl.value, {
        onChange: (next) => (visible.value = next),
    });
});
onBeforeUnmount(() => controller?.destroy());
</script>

<template>
    <!-- Tooltip.vue -->
    <div
        ref="panelEl"
        popover="manual"
        class="tooltip"
        role="tooltip"
        :id="id"
    >
        {{ label }}
    </div>
</template>
