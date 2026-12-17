# CheckListItem

One check list item component with a checkbox.

- HTML tag: `<li wrapped in ol>`
- CSS class: `check-list-item`

## Markup

The markup to copy, as the package ships it.

```html
<ol>
  <li class="check-list-item">
    <label>
      <input
        type="checkbox"
        name="example"
        value="example"
        aria-describedby="check-list-item-description-example"
      />
      <!-- Consumer provides the item text -->
    </label>
    <span
      class="check-list-item-description"
      id="check-list-item-description-example"
    >
      <!-- Consumer provides the optional description -->
    </span>
  </li>
</ol>
```

## Keyboard

Tab moves to the checkbox; Space ticks or unticks it (native checkbox)

## Accessibility

a `<label>` wraps the native checkbox and the item text, which name it; name and value go on the checkbox, so a ticked item is sent with a form; an optional description sits after the label, outside it, in span.check-list-item-description, and the checkbox's aria-describedby names its id (leave both out when there is no description); the checkbox's checked state is the native one, so the page reads and sets it with input.checked and the change event (tasks.md P96-T43, the Svelte bind:checked of P96-T30)

## Binding

Put `x-model` on the checkbox: `x-model="done"` for one flag, or `x-model="selected"` on every item's checkbox, each
with its own `value`, for an array of ticked ids (tasks.md P96-T43, the Svelte `bind:checked`). Leave out the description
span and `aria-describedby` when there is no description, and give each item its own description id.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
