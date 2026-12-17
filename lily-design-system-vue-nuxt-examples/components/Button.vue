<script setup lang="ts">
// Button component
//
// A headless button for triggering actions, built on the native HTML <button>
// element for inherent accessibility and keyboard support. Supports action
// buttons, submit/reset buttons, and toggle buttons via the pressed prop.
// Commonly used for form submissions, dialogs, menus, and toolbar actions.
//
// Props:
//   className — string, optional. CSS class name.
//   type — "button" | "submit" | "reset", default "button". HTML button type.
//   disabled — boolean, default false. Whether the button is disabled.
//   disabledFocusable — boolean, default false. With disabled, keep the button focusable: aria-disabled="true"
//     instead of the native disabled, and a click (pointer, Enter, Space, implicit submission) does nothing.
//   pressed — boolean | undefined, default undefined. Toggle button state; when provided, aria-pressed is rendered.
//   label — string, optional. Accessible label override via aria-label.
//   Clicks: listen with @click. There is no onclick prop, and :onclick on a server-rendered page is never attached.
//   default slot. The button content.
//   ...restProps — additional HTML attributes spread onto the <button>.
//
// Syntax:
//   <Button @click="handleClick">Click me</Button>
//
// Examples:
//   <!-- Submit button in a form -->
//   <Button type="submit" :disabled="isSubmitting">Submit</Button>
//
//   <!-- Toggle button with pressed state -->
//   <Button :pressed="isBold" @click="isBold = !isBold">Bold</Button>
//
//   <!-- Button with accessible label override -->
//   <Button label="Close dialog" @click="handleClose">X</Button>
//
// Keyboard:
//   - Tab: Focus the button
//   - Enter: Activate the button
//   - Space: Activate the button
//
// Accessibility:
//   - Implicit button role from <button> element
//   - aria-pressed for toggle button state (only when pressed prop is provided)
//   - aria-label for screen reader text override
//   - Native disabled attribute prevents clicks and signals aria-disabled
//
// Internationalization:
//   - Button text comes through default slot; no hardcoded strings
//   - Label override comes through label prop
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Defaults to type="button" to prevent accidental form submissions
//   - aria-pressed is only rendered when pressed prop is explicitly provided
//
// References:
//   - WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/

import { computed, useAttrs } from "vue";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** HTML button type */
        type?: "button" | "submit" | "reset";
        /** Whether the button is disabled */
        disabled?: boolean;
        /**
         * How `disabled` disables: with this, the button stays focusable, so a keyboard user can reach it and hear its
         * name and description (a busy action, say): aria-disabled="true" instead of the native disabled attribute, and
         * a click, Enter, Space or a form's implicit submission does nothing. Without `disabled` it changes nothing
         * (tasks.md P85-T15, P96-T35).
         */
        disabledFocusable?: boolean;
        /** Toggle button pressed state (undefined = not a toggle button) */
        pressed?: boolean;
        /** Accessible label override */
        label?: string;
    }>(),
    {
        type: "button",
        disabled: false,
        disabledFocusable: false,
        pressed: undefined,
        label: undefined,
    },
);

// The consumer's @click falls through as attrs.onClick; it is called from here, so a refused click never reaches it.
const attrs = useAttrs();
const rest = computed(() => {
    const { onClick: _onClick, ...others } = attrs;
    return others;
});
const refused = computed(() => props.disabled && props.disabledFocusable);

// Cancelling the click cancels what it would do: a submit or reset, including the click a browser sends to a form's
// default button when Enter is pressed in one of its fields.
function click(event: MouseEvent) {
    if (refused.value) {
        event.preventDefault();
        event.stopPropagation();
        return;
    }
    const handler = attrs.onClick as
        ((event: MouseEvent) => void) | ((event: MouseEvent) => void)[] | undefined;
    for (const fn of Array.isArray(handler) ? handler : handler ? [handler] : []) fn(event);
}
</script>

<template>
    <!-- Button.vue -->
    <button
        class="button"
        :type="type"
        :disabled="disabled && !disabledFocusable"
        :aria-disabled="refused ? 'true' : undefined"
        :aria-pressed="pressed"
        :aria-label="label"
        v-bind="rest"
        @click="click"
    >
        <slot />
    </button>
</template>
