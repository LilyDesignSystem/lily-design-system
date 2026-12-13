# PolskaPeselInput

A headless input for entering Poland's PESEL.

- Element: `<lily-polska-pesel-input>`

## Usage

From the Storybook story, `components/polska-pesel-input.stories.ts`.

```html
<lily-polska-pesel-input label="PESEL"></lily-polska-pesel-input>
```

## Format

11 numeric digits; assigned shortly after birth and unchanged for life.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/polska-pesel-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/PESEL
