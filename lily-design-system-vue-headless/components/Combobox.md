# Combobox

A combobox combines a text input with a dropdown listbox of suggestions, providing an autocomplete or type-ahead search experience. Users type into the input to filter suggestions, then select from matching options in the dropdown. This pattern is commonly used for search fields, address inputs, tag selectors, and any scenario where users choose from a large set of options.

The component manages the input value and dropdown open state as bindable props, so consumers can reactively filter options and control visibility. It supports full ARIA combobox semantics including `aria-expanded`, `aria-controls`, and `aria-autocomplete` for screen reader accessibility.

Use `name` to submit the selected option’s value. Typing clears that selection. When you pass `form`, both the text input and the hidden field belong to that form. Resetting it restores the initial text and selection and closes the list.

## Implementation Notes

- Renders a wrapper `<div>` containing an `<input>` with `role="combobox"` and a persistent `<div>` with `role="listbox"`.
- Generates a unique `listboxId` with Vue’s `useId()` for the `aria-controls` relationship between input and listbox.
- Two-way binding of `value` with `v-model`
- Two-way binding of `open` with `v-model:open`
- The listbox stays mounted while closed so `aria-controls` always points to an element.
- `combobox-keys.ts` owns the keys, typing, blur and pointer.
- Spreads `restProps` onto the outer wrapper `<div>`.

## Props

- `label`: string (required) -- accessible name applied via `aria-label` on both the input and listbox.
- `describedBy`: string (optional) -- ids for `aria-describedby` on the inner `<input>`, such as a field's description and error; fallthrough attributes go to the wrapper, so they cannot carry it (tasks.md P96-T17).
- `invalid`: boolean (default: `false`) -- `aria-invalid="true"` on the inner `<input>` while an error is shown.
- `value`: string (default: `""`) -- bindable current text input value.
- `open`: boolean (default: `false`) -- bindable dropdown visibility state.
- default slot (required) -- option elements rendered inside the listbox dropdown.
- `...restProps`: unknown -- additional attributes spread onto the wrapper `<div>`.

## Usage

```vue
<Combobox label="Search" v-model="value" v-model:open="open">
  <div
    role="option"
    tabindex="-1"
  >
    Option 1
  </div>
</Combobox>
```

```vue
<script setup lang="ts">
import { computed, ref } from "vue";
import Combobox from "./Combobox.vue";
const value = ref("");
const open = ref(false);
let options = ["Apple", "Banana", "Cherry"];
const filtered = computed(() =>
  options.filter((o) => o.toLowerCase().includes(value.value.toLowerCase())),
);
</script>

<template>
  <Combobox
    label="Select a fruit"
    v-model="value"
    v-model:open="open"
  >
    <template v-for="option in filtered">
      <div
        role="option"
        tabindex="-1"
        @click="
          value = option;
          open = false;
        "
      >
        {{ option }}
      </div>
    </template>
  </Combobox>
</template>
```

## Keyboard Interactions

- ArrowDown, ArrowUp: open on the first or last option; while open, move and wrap
- Home, End: jump to the first or last option while open; while closed they stay the caret's
- Enter: choose the highlighted option; with none highlighted it is left alone, so a form still submits
- Escape: close while open; while closed it is left alone, so an enclosing dialog still gets it
- Alt+ArrowDown: open without moving the highlight
- Alt+ArrowUp: close
- A key during IME composition belongs to the IME

## ARIA

- `role="combobox"` -- on the `<input>`, identifies it as a combobox widget.
- `aria-label` -- provides an accessible name for both the input and the listbox.
- `aria-expanded` -- reflects the `open` state, telling screen readers whether the dropdown is visible.
- `aria-controls` -- links the input to its associated listbox by ID.
- `aria-autocomplete="list"` -- indicates the input provides autocomplete suggestions via a list.
- `role="listbox"` -- on the dropdown container, identifies it as a list of selectable options.

## References

- WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/

## Form value (tasks.md P96-T45)

`name`, `form`, `inputId` and `v-model:selected`: the chosen option's `data-value` (else its text), cleared when the person types; a hidden input sends it, never the words in the field, and a form reset puts the text and the selection back.
