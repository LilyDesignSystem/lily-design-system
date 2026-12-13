# ColorRadioInput

A bare `<input type="radio">` for one choice of a colour swatch, without a wrapping label. It carries the colour as `data-color` and the `--color-radio-input-color` custom property, so consumer CSS can draw the swatch, and uses `aria-label` for the colour's name in words, so the choice never rests on colour alone (WCAG 1.4.1).

Use it inside a `ColorRadioGroup`. For a radio with a visible text label, wrap a native radio in a `<label>` instead.

## Implementation Notes

- Renders a native `<input type="radio">` element
- Sets `data-color` and `--color-radio-input-color` from `color`, which is also the default `value`
- Uses `aria-label` for accessible naming (no visible label element included)
- Supports `name` attribute for grouping radio buttons into a mutually exclusive set
- Supports `value` attribute for identifying which option is selected
- Supports `checked` and `disabled` states
- Does not use `controlled` for checked state; consumers can use event handlers or bind directly
- Spreads `restProps` for consumer customization (e.g., `onChange`, `id`)

## Props

- `color`: string (required) -- the CSS colour, exposed as `data-color` and the `--color-radio-input-color` custom property
- `label`: string (required) -- accessible name via `aria-label`, the colour's name in words
- `name`: string (default: `undefined`) -- radio group name for mutual exclusion
- `value`: string (default: the colour) -- the value representing this radio option
- `checked`: boolean (default: `false`) -- whether this radio button is currently selected
- `disabled`: boolean (default: `false`) -- whether the radio button is disabled
- `...restProps`: any additional HTML attributes spread onto the input

## Usage

```tsx
<ColorRadioInput
  label="Blue"
  color="#005eb8"
  name="colour"
  value="blue"
/>
```

```tsx
<ColorRadioGroup label="Colour">
  <ColorRadioInput
    label="Blue"
    color="#005eb8"
    name="colour"
    value="blue"
    checked={true}
  />
  <ColorRadioInput
    label="Green"
    color="#007f3b"
    name="colour"
    value="green"
  />
  <ColorRadioInput
    label="Red"
    color="#d5281b"
    name="colour"
    value="red"
  />
</ColorRadioGroup>
```

```tsx
<ColorRadioInput
  label="Gold (out of stock)"
  color="#ffb81c"
  name="colour"
  value="gold"
  disabled={true}
/>
```

## Keyboard Interactions

Native radio input keyboard behavior is handled by the browser:

- **Tab**: Moves focus to the selected radio in the group (or the first if none selected)
- **Arrow Up / Arrow Left**: Moves selection to the previous radio in the group
- **Arrow Down / Arrow Right**: Moves selection to the next radio in the group
- **Space**: Selects the focused radio button (if not already selected)

## ARIA

- `aria-label={label}` -- provides an accessible name for the radio button since no visible `<label>` element is included

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
- MDN input type="radio": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio
