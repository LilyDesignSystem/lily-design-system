# Combobox

A text input combined with a dropdown list for filtering options.

- HTML tag: `<div>`
- CSS class: `combobox`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="combobox"
  x-data="lilyCombobox()"
  x-bind="root"
>
  <input
    class="combobox-input"
    type="text"
    aria-label=""
    aria-controls="combobox-listbox-1"
    x-bind="input"
  />
  <div
    class="combobox-listbox"
    id="combobox-listbox-1"
    aria-label=""
    x-bind="listbox"
  >
    <div
      class="combobox-option"
      x-bind="option('combobox-option-1')"
    >
      <!-- Consumer provides option -->
    </div>
    <div
      class="combobox-option"
      x-bind="option('combobox-option-2')"
    >
      <!-- Consumer provides option -->
    </div>
    <div
      class="combobox-option"
      x-bind="option('combobox-option-3')"
    >
      <!-- Consumer provides option -->
    </div>
  </div>
</div>
```

## Field wiring

A field's description and error ids go in `aria-describedby` on the `<input>`, and `aria-invalid="true"` goes on the
`<input>` while an error is shown, never on the wrapper `<div>` (tasks.md P96-T17):

```html
<input
  …
  aria-describedby="person-hint person-error"
  aria-invalid="true"
/>
```

## Keyboard

type to filter; ArrowDown/ArrowUp open and move (wrapping); Enter chooses; Escape closes

## Accessibility

role="combobox" on the input with aria-expanded, aria-controls, aria-autocomplete="list" and aria-activedescendant; the popup is role="listbox"

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)

## Form value

To send the chosen option with a form (tasks.md P96-T45), put `<input type="hidden" name="fruit" x-bind="field" />` inside the combobox and give the text input no name: it sends the option's `data-value` (else its text), typing clears it, and a form reset puts the text and the selection back. `lilyCombobox(value, open, selected)` takes the first selection.
