# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor: moving with the arrow keys, typing, or clicking an option chooses it. Use it to pick one of a short list (hours, minutes, months, years) in the manner of a scroll wheel. The element owns the roles and the keys; the wheel LOOK (scroll snapping, fading, 3-D) is the consumer's CSS.

Options are declared as child `<option>` elements, as for a `<select>` (value, disabled, label = text), read when the element connects; set the `options` property to replace them later.

- Element: `<lily-wheel-picker>`

## Usage

From the Storybook story, `components/wheel-picker.stories.ts`.

```html
<lily-wheel-picker
  label="Month"
  value="2"
  ><option value="1">January</option>
  <option value="2">February</option>
  <option value="3">March</option></lily-wheel-picker
>
```

## Attributes

- `label` — REQUIRED. Accessible name of the listbox.
- `value` — the selected option's value; absent or unknown selects nothing. Reflects the current selection.
- `loop` — boolean. Arrow keys wrap from the last enabled option to the first and back.
- `page-size` — number, default 5. Enabled options PageUp / PageDown move by.
- `disabled` — boolean. Ignores keys and clicks; not focusable.
- `orientation` — "vertical" (default) or "horizontal". Horizontal moves with ArrowLeft / ArrowRight, swapped right-to-left (the nearest `dir`).
- `name` — when set, a hidden input carries the value for a form. It is disabled, so not submitted, while the element is disabled, and a form reset puts the element back to the value it had when it connected.
- `form` — the id of the form the hidden input belongs to, when the element sits outside it.
- Other attributes (id, data-_, aria-_) are passed through to the root `<div>`; the host's class follows the base class.

## Events

a bubbling `change` event when the selection changes, by the user or by a form reset (read `element.value`).

**Scrolling:** when the user turns the wheel and it settles, the enabled option nearest the middle is chosen; the element's own centring chooses nothing.

Markup (light DOM, inside the host): `<div class="wheel-picker">` `<div class="wheel-picker-list" role="listbox" aria-orientation tabindex="0" aria-activedescendant>` `<div class="wheel-picker-option" role="option" aria-selected aria-disabled? data-value>`…`</div>` `</div>` `<input type="hidden" name value form? disabled?>` (only with `name`) `</div>`

Keyboard (APG listbox, selection follows focus): ArrowDown / ArrowUp (ArrowRight / ArrowLeft when horizontal), Home / End, PageDown / PageUp, type-ahead over the labels. Disabled options are skipped.

## References

- `components/wheel-picker/index.md` (canonical contract)
