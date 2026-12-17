<script setup lang="ts">
// CheckListItem component
//
// A single item within a CheckList. Renders as an <li> containing a
// checkbox <input> and a <label> for the item text. Supports checked
// and disabled states. Designed for use inside a CheckList <ol>.
//
// Props:
//   className — string, optional. CSS class name.
//   checked — boolean, default false, v-model:checked. Whether the checkbox is checked; v-model:checked
//             follows the user's ticks back into the caller's state (tasks.md P96-T43, the Svelte
//             bind:checked of P96-T30).
//   disabled — boolean, default false. Whether the checkbox is disabled.
//   name — string, optional. The checkbox's form field name.
//   value — string, optional. The checkbox's form value (sent when ticked).
//   description slot, optional. Text after the label, outside it, linked to the checkbox with
//             aria-describedby, so it is read as a description and not as part of the name.
//   default slot. The label content for this item.
//   ...restProps — additional HTML attributes spread onto the <li>.
//
// Syntax:
//   <CheckListItem>Task one</CheckListItem>
//
// Examples:
//   <!-- Checked item -->
//   <CheckListItem checked>Create account</CheckListItem>
//
//   <!-- Disabled item -->
//   <CheckListItem disabled>Locked step</CheckListItem>
//
//   <!-- Bound to the caller's state, sent with a form, with a description -->
//   <CheckListItem v-model:checked="done" name="roadmap" value="rm-102">
//       Cardiac care
//       <template #description>Owned by the heart team</template>
//   </CheckListItem>
//
// Keyboard:
//   - Space: toggles the checkbox when focused
//   - Tab: moves focus to the next focusable element
//
// Accessibility:
//   - Native <input type="checkbox"> provides built-in accessibility
//   - <label> wraps the checkbox and text for a larger click target
//   - disabled attribute prevents interaction when set
//
// Internationalization:
//   - Item text comes through default slot; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Must be used inside a CheckList component (which provides the <ol>)
//
// References:
//   - MDN checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox

import { computed, ref, useId, useSlots } from "vue";
import { useFormReset } from "./form-reset";

withDefaults(
    defineProps<{
        /** Whether the checkbox is disabled. */
        disabled?: boolean;
        /** The checkbox's form field name. */
        name?: string;
        /** The checkbox's form value. */
        value?: string;
    }>(),
    {
        disabled: false,
        name: undefined,
        value: undefined,
    },
);

/** Whether the checkbox is checked. v-model:checked. */
const checked = defineModel<boolean>("checked", { default: false });
const slots = useSlots();
const descriptionId = `check-list-item-description-${useId()}`;
const hasDescription = computed(() => Boolean(slots.description));
const field = ref<HTMLInputElement | null>(null);
useFormReset(checked, field);
</script>

<template>
    <!-- CheckListItem.vue -->
    <li class="check-list-item">
        <label>
            <input
                type="checkbox"
                ref="field"
                v-model="checked"
                :disabled="disabled"
                :name="name"
                :value="value"
                :aria-describedby="hasDescription ? descriptionId : undefined"
            />
            <slot />
        </label>
        <span
            v-if="hasDescription"
            class="check-list-item-description"
            :id="descriptionId"
            ><slot name="description"
        /></span>
    </li>
</template>
