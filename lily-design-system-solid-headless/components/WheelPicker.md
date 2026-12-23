# WheelPicker

A single-select listbox, vertical by default, where the selection follows the cursor: moving with the arrow keys, typing, or clicking an option chooses it. Use it to pick one of a short list (hours, minutes, months, years) in the manner of a scroll wheel. The component owns the roles and the keys; the wheel LOOK (scroll snapping, fading, 3-D) is the consumer's CSS.

Controlled: the consumer holds `value` and updates it in `onChange`.

For a picker outside its form, pass the form’s ID in `form`. Reset restores the initial value and clears the type-ahead prefix. Changing `form` transfers reset handling to the new owner.

## Props

- `class` — string, optional. Consumer class appended after the base class.
- `label` — string, required. Accessible name of the listbox.
- `options` — { value: string; label: string; disabled?: boolean }[], required.
- `value` — string. The selected option's value; "" or an unknown value selects nothing.
- `onChange` — (value: string) => void. Called once when the selection changes: by a key, a click, or the user scrolling the wheel, once it settles (never for each option it passes).
- `loop` — boolean, default false. Arrow keys wrap from the last enabled option to the first and back.
- `pageSize` — number, default 5. Enabled options PageUp / PageDown move by.
- `disabled` — boolean, default false. Ignores keys and clicks; not focusable.
- `orientation` — "vertical" | "horizontal", default "vertical". Horizontal moves with ArrowLeft / ArrowRight, swapped right-to-left (the nearest `dir`).
- `name` — string, optional. When set, a hidden input carries the value for a form. It is disabled, so not submitted, while the picker is disabled, and a form reset puts the picker back to the value it was given first.
- `form` — string, optional. The id of the form the hidden input belongs to, when the picker sits outside it.
- `...restProps` — spread onto the root `<div>`.

## Markup

- `<div class="wheel-picker">` `<div class="wheel-picker-list" role="listbox" aria-orientation tabindex="0" aria-activedescendant>` `<div class="wheel-picker-option" role="option" aria-selected aria-disabled? data-value>`…`</div>` `</div>` `<input type="hidden" name value form? disabled?>` (only with `name`) `</div>`
- Keyboard (APG listbox, selection follows focus): ArrowDown / ArrowUp (ArrowRight / ArrowLeft when horizontal), Home / End, PageDown / PageUp, type-ahead over the labels. Disabled options are skipped. Scrolling: when the user turns the wheel and it settles, the enabled option nearest the middle is chosen; the component's own centring chooses nothing.
