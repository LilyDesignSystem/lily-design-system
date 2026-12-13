# ColorRadioInput

A headless bare `<input type="radio">` element for one choice of a color swatch, carrying data-color and the --color-radio-input-color custom property for consumer CSS, without a wrapping label, designed for custom radio group layouts where labels are provided separately or by a parent component. It uses aria-label for accessible naming. Useful in custom card selection interfaces, segmented controls, and layouts where the radio button and its label need independent positioning or styling.

## Props

- `class` — string, optional. CSS class name.
- `color` — string, required. The CSS colour: data-color and --color-radio-input-color; also the default value.
- `label` — string, required. Accessible name via aria-label.
- `name` — string, optional. Radio group name for mutual exclusion.
- `value` — string, optional. The value representing this radio option.
- `checked` — boolean, default false. Whether this radio button is selected.
- `disabled` — boolean, default false. Whether the radio button is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<ColorRadioInput
  label="Blue"
  color="#005eb8"
  name="choice"
  value="blue"
/>
```

```tsx
<ColorRadioInput label="Blue" color="#005eb8" name="colour" value="blue" checked />
<ColorRadioInput label="Green" color="#007f3b" name="colour" value="green" />
<ColorRadioInput label="Red" color="#d5281b" name="colour" value="red" />
```

## Keyboard

- Tab: moves focus to the selected radio in the group (or first if none selected)
- Arrow Up / Arrow Left: moves selection to the previous radio in the group
- Arrow Down / Arrow Right: moves selection to the next radio in the group
- Space: selects the focused radio button if not already selected

## Accessibility

- aria-label provides an accessible name since no visible `<label>` is included
- Native radio input provides built-in role="radio" semantics

## Internationalization

- The label prop is the only user-facing text; no hardcoded strings

## References

- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radiobutton/
- MDN input type="radio": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/radio
