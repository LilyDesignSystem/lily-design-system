# Button

A button is a fundamental UI/UX component that allows users to trigger an action
or event within an interface, such as submitting a form, navigating to another
page, or opening a menu. Buttons are essential for guiding users through tasks,
providing clear feedback on actions, and enhancing the overall user experience
by offering intuitive, actionable controls.

This headless component uses the native HTML `<button>` element for inherent
accessibility and keyboard support. It supports toggle button semantics via the
`pressed` prop, accessible label overrides, and all standard button types.

## Implementation Notes

- Uses native `<button>` element for inherent keyboard and accessibility support
- Defaults to `type="button"` (not "submit") to prevent accidental form submissions
- `aria-pressed` only rendered when `pressed` prop is provided (toggle button pattern)
- `aria-label` provides screen reader override when button text alone is insufficient
- Native disabled attribute prevents click events automatically

## Props

- `type`: "button" | "submit" | "reset" (default: "button")
- `disabled`: boolean (default: false)
- `disabledFocusable`: boolean (default: false) -- with `disabled`, the button stays focusable: `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing
- `pressed`: boolean | undefined (default: undefined) -- toggle button state
- `label`: string (optional) -- accessible label override
- Clicks: listen with `@click`. There is no `onclick` prop, and `:onclick` on a server-rendered page is never attached
- default slot -- button content
- `...restProps`: Any additional HTML attributes

## Usage

Basic action button:

```vue
<script setup lang="ts">
import Button from "./Button.vue";

function handleClick() {
  console.log("clicked");
}
</script>

<template>
  <Button @click="handleClick">Click me</Button>
</template>
```

Submit button in a form:

```vue
<script setup lang="ts">
import { ref } from "vue";
import Button from "./Button.vue";

const isSubmitting = ref(false);
</script>

<template>
  <form>
    <Button
      type="submit"
      :disabled="isSubmitting"
      >Submit</Button
    >
  </form>
</template>
```

Toggle button with pressed state:

```vue
<script setup lang="ts">
import { ref } from "vue";
import Button from "./Button.vue";

const isBold = ref(false);
</script>

<template>
  <Button
    :pressed="isBold"
    @click="isBold = !isBold"
    >Bold</Button
  >
</template>
```

With accessible label override:

```vue
<Button label="Close dialog" @click="handleClose">X</Button>
```

## Keyboard Interactions

- Tab: Focus the button
- Enter: Activate the button
- Space: Activate the button
- (All handled natively by `<button>` element)

## ARIA

- Implicit `button` role from `<button>` element
- `aria-pressed` for toggle button state (when provided)
- `aria-label` for screen reader text override
- `aria-disabled` from native disabled attribute, or `aria-disabled="true"` with `disabledFocusable`

## References

- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
