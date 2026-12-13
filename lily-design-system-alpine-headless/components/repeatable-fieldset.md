# RepeatableFieldset

A group of identical fieldsets that a person adds to and removes from ("add another").

- HTML tag: `<fieldset>`
- CSS class: `repeatable-fieldset`

## Markup

The markup to copy, as the package ships it.

```html
<fieldset
  class="repeatable-fieldset"
  data-count="2"
>
  <legend>Medicines</legend>
  <fieldset
    class="repeatable-fieldset-item"
    data-index="0"
  >
    <legend class="repeatable-fieldset-item-legend">Medicine 1</legend>
    <label for="medicine-0">Name</label>
    <input
      id="medicine-0"
      name="medicine-0"
      value="Aspirin"
    />
    <button
      type="submit"
      class="repeatable-fieldset-remove"
      name="medicines-remove"
      value="0"
      formnovalidate
    >
      Remove medicine 1
    </button>
  </fieldset>
  <fieldset
    class="repeatable-fieldset-item"
    data-index="1"
  >
    <legend class="repeatable-fieldset-item-legend">Medicine 2</legend>
    <label for="medicine-1">Name</label>
    <input
      id="medicine-1"
      name="medicine-1"
    />
    <button
      type="submit"
      class="repeatable-fieldset-remove"
      name="medicines-remove"
      value="1"
      formnovalidate
    >
      Remove medicine 2
    </button>
  </fieldset>
  <button
    type="submit"
    class="repeatable-fieldset-add"
    name="medicines-add"
    value="1"
    formnovalidate
  >
    Add another medicine
  </button>
</fieldset>
```

## Keyboard

Tab moves through each item's fields, its remove button, then the add button

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
