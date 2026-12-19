<script setup lang="ts">
import { onMounted, shallowRef, useAttrs, watch } from "vue";
import { usePopoverState } from "./popover";
import { warnMissingName, warnMissingProp } from "./dev-warning";
import { tooltipTrigger } from "./tooltip-trigger";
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
//   <Tooltip id="tip" label="Additional info" v-model:visible="showTip" />
//
// Examples:
//   <!-- Tooltip linked to a trigger button -->
//   <button aria-describedby="tip"
//     @mouseenter="() => showTip = true"
//     @mouseleave="() => showTip = false">Hover me</button>
//   <Tooltip id="tip" label="Additional info" v-model:visible="showTip" />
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
//   - Uses v-if="visible" for conditional rendering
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
        /**
         * The trigger element itself, instead of its id: for a trigger with no id, in a portal or a shadow root. It wins over
         * `triggerId`; the tooltip wires to it once it is set, such as from a template ref (tasks.md P85-T10).
         */
        trigger?: HTMLElement | null;
    }>(),
    {
        id: undefined,
        triggerId: undefined,
        trigger: undefined,
    },
);

warnMissingName("Tooltip", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const visible = defineModel<boolean>("visible", { default: false });
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, visible);

onMounted(() =>
    watch(
        () => [props.trigger, props.triggerId] as const,
        ([trigger, triggerId], _old, onCleanup) => {
            if (!trigger && !triggerId) return;
            const target = trigger ?? document.getElementById(triggerId!);
            if (!target) {
                warnMissingProp(
                    "Tooltip",
                    "trigger element",
                    undefined,
                    `Nothing has the id "${triggerId}", so it never shows.`,
                );
                return;
            }
            const controller = tooltipTrigger(target, panelEl.value!, {
                onChange: (next) => (visible.value = next),
            });
            onCleanup(() => {
                controller.destroy();
                // A trigger removed while it is hovered or focused sends no leaving event.
                visible.value = false;
            });
        },
        { immediate: true, flush: "post" },
    ),
);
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
