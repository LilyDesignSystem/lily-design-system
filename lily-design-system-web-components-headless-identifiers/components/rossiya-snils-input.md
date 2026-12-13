# RossiyaSnilsInput

A headless input for entering Russia's СНИЛС (SNILS).

- Element: `<lily-rossiya-snils-input>`

## Usage

From the Storybook story, `components/rossiya-snils-input.stories.ts`.

```html
<lily-rossiya-snils-input label="СНИЛС (SNILS)"></lily-rossiya-snils-input>
```

## Format

Eleven digits, NNN-NNN-NNN CC, a Modulus-101 check value over the first nine.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/rossiya-snils-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/SNILS
