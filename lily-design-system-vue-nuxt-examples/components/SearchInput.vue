<script setup lang="ts">
// SearchInput component
//
// A headless search field using the native HTML <input type="search"> element.
// Provides semantic search meaning and may trigger browser-specific behaviors
// such as a clear button, search icon, or search-optimized mobile keyboard.
// Commonly used for site-wide search bars, filtering lists, and query entry.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current search text; bindable with v-model.
//   required — boolean, default false. Whether the field must be filled before form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <SearchInput label="Search" v-model />
//
// Examples:
//   <!-- Required search with binding -->
//   <SearchInput label="Filter products" v-model="query" required />
//
//   <!-- With placeholder and name -->
//   <SearchInput label="Search articles" v-model placeholder="Type to search..." name="q" />
//
// Keyboard:
//   - Escape: clears text that is there, in every browser, and stops there so a dialog or popup
//     around it stays open; on an empty field it passes through. A consumer's @keydown runs first and can keep the text
//     by preventing the default (tasks.md P96-T60)
//   - Enter: submits the containing form (standard input behavior)
//
// Accessibility:
//   - aria-label provides the accessible name since there is no visible <label> element
//   - Native <input type="search"> has implicit search semantics
//
// Internationalization:
//   - The label prop externalizes the accessible name for localization
//   - Placeholder text should be provided via restProps for localization
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Value uses defineModel() for two-way binding with v-model
//   - No visible <label> element — relies on aria-label
//
// References:
//   - MDN input type="search": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/search
//   - WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/

import { ref } from "vue";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";
import { clearOnEscape } from "./search-escape";

// The attributes are bound by hand, before @keydown, so a consumer's handler runs before the component's.
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        required: false,
        disabled: false,
    },
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
useNameWarning("SearchInput", props, field);
useFormReset(modelValue, field);
</script>

<template>
    <!-- SearchInput.vue -->
    <input
        class="search-input"
        type="search"
        :aria-label="label || undefined"
        ref="field"
        v-model="modelValue"
        :required="required"
        :disabled="disabled"
        v-bind="$attrs"
        @keydown="clearOnEscape"
    />
</template>
