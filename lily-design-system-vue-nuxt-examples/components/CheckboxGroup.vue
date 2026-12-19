<script setup lang="ts">
import { ref } from "vue";
import { useNameWarning } from "./name-warning";
// CheckboxGroup component
//
// A headless fieldset container that groups related checkboxes under the ARIA
// group role. It keeps no state: the checkboxes are native, and group-level disabled is the fieldset's own. A "Select
// all" checkbox is the consumer's few lines of script (recipes/checkbox-group/select-all.html). Used when multiple related
// checkboxes need semantic grouping and accessible labelling.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a <legend> inside or aria-labelledby names the group (P85-T24). Accessible label for the checkbox group via aria-label.
//   disabled — boolean, default false. Disables the entire group via fieldset disabled.
//   default slot. Checkbox elements to render inside the fieldset.
//   ...restProps — additional HTML attributes spread onto the <fieldset>.
//
// Syntax:
//   <CheckboxGroup label="Features">...</CheckboxGroup>
//
// Examples:
//   <!-- Checkbox group with labeled options -->
//   <CheckboxGroup label="Features">
//     <label><input type="checkbox" name="features" value="wifi" /> Wi-Fi</label>
//     <label><input type="checkbox" name="features" value="bluetooth" /> Bluetooth</label>
//     <label><input type="checkbox" name="features" value="gps" /> GPS</label>
//   </CheckboxGroup>
//
//   <!-- Disabled checkbox group -->
//   <CheckboxGroup label="Toppings" disabled>
//     <label><input type="checkbox" name="toppings" value="cheese" /> Cheese</label>
//   </CheckboxGroup>
//
// Keyboard:
//   - Tab: moves focus between checkboxes within the group (native behavior)
//   - Space: toggles the focused checkbox checked state (native behavior)
//
// Accessibility:
//   - role="group" identifies the fieldset as a group of related checkboxes
//   - aria-label provides an accessible name so screen readers announce the group purpose
//   - Native <fieldset> disabled attribute propagates to all child inputs
//
// Internationalization:
//   - The label prop is the only text; all option labels come through children
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No internal state management; checkbox selection handled by native checkbox behavior
//   - Consumer provides checkbox inputs as children, typically wrapped in <label> elements
//
// References:
//   - WAI-ARIA Checkbox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/checkbox/
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

const props = withDefaults(
    defineProps<{
        /** Accessible label for the group. Optional when a <legend> inside or aria-labelledby names the group; an empty label renders no aria-label (tasks.md P85-T24). */
        label?: string;
        /** Disables the entire group. */
        disabled?: boolean;
    }>(),
    {
        disabled: false,
    },
);

const field = ref<HTMLFieldSetElement | null>(null);
useNameWarning("CheckboxGroup", props, field);
</script>

<template>
    <!-- CheckboxGroup.vue -->
    <fieldset
        ref="field"
        class="checkbox-group"
        role="group"
        :aria-label="label || undefined"
        :disabled="disabled"
    >
        <slot />
    </fieldset>
</template>
