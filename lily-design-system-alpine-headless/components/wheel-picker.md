# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor.

- HTML tag: `<div>` holding a listbox `<div>`
- CSS class: `wheel-picker (sub-elements: wheel-picker-list, wheel-picker-option)`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="wheel-picker"
  x-data="lilyWheelPicker({ value: '2', options: [{ value: '1', label: 'January' }, { value: '2', label: 'February' }, { value: '3', label: 'March' }] })"
>
  <div
    class="wheel-picker-list"
    x-ref="list"
    x-bind="list"
    aria-label=""
  >
    <template
      x-for="(option, index) in options"
      :key="option.value"
    >
      <div
        class="wheel-picker-option"
        role="option"
        :id="uid + '-option-' + index"
        :aria-selected="index === selectedIndex ? 'true' : 'false'"
        :aria-disabled="option.disabled ? 'true' : null"
        :data-value="option.value"
        :data-index="index"
        x-text="option.label"
      ></div>
    </template>
  </div>
  <input
    type="hidden"
    name="month"
    x-ref="input"
    x-bind="input"
  />
</div>
```

## Keyboard

ArrowDown / ArrowUp (ArrowRight / ArrowLeft when horizontal, swapped right-to-left), Home / End, PageDown / PageUp, type-ahead over the labels; disabled options are skipped

## Accessibility

role="listbox" with aria-orientation and aria-activedescendant on the focusable list; each option is role="option" with aria-selected (and aria-disabled when disabled). The label is the consumer's.

## Options

options [{ value, label, disabled? }], value, loop, pageSize, disabled, orientation. A `change` event fires with { value }. Forms: the optional hidden input (x-ref="input", x-bind="input") carries the value, is disabled with the picker, takes your name and form attributes, and a form reset puts the picker back to its first value.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
