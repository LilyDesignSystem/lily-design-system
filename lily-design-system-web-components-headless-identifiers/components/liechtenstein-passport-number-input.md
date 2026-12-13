# LiechtensteinPassportNumberInput

A headless input for entering Liechtenstein's passport number.

- Element: `<lily-liechtenstein-passport-number-input>`

## Usage

From the Storybook story, `components/liechtenstein-passport-number-input.stories.ts`.

```html
<lily-liechtenstein-passport-number-input
  label="Passport Number"
></lily-liechtenstein-passport-number-input>
```

## Format

1 letter followed by 5 digits (e.g. R00536).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/liechtenstein-passport-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Liechtenstein_passport
