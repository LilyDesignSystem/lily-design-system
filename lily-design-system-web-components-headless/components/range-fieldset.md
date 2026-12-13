# RangeFieldset

A two-thumb range (tasks.md P34-T1): a real `<fieldset>` with a visible `<legend>` and two native `<input type="range">` on one scale, for the minimum and the maximum of a span of values. The thumbs cannot cross: a thumb moved past the other stops where the other is. Each value is its own form field, and a native form reset puts both back.

- Element: `<lily-range-fieldset>`

## Usage

From the Storybook story, `components/range-fieldset.stories.ts`.

```html
<lily-range-fieldset
  legend="Price"
  minimum-label="Lowest price"
  maximum-label="Highest price"
  minimum="20"
  maximum="80"
  minimum-name="price-min"
  maximum-name="price-max"
></lily-range-fieldset>
```

## Attributes

- `legend` — REQUIRED. The group's visible name.
- `minimum-label`, `maximum-label` — REQUIRED. Each thumb's accessible name.
- min (default 0), max (default 100), step (default 1) — the shared scale.
- minimum (default min), maximum (default max) — the starting values; also live `minimum` and `maximum` properties.
- `minimum-name`, `maximum-name` — form field names.
- `disabled` — disables both thumbs.
- `...rest` — spread onto the generated `<fieldset>`.

## Events

- `change` — bubbles from the native inputs; read `minimum` and `maximum` on the element.

## References

- `components/range-fieldset/index.md` (canonical contract)
- WAI-ARIA Multi-Thumb Slider: https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/
