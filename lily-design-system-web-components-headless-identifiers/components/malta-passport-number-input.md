# MaltaPassportNumberInput

A headless input for entering Malta's passport number.

- Element: `<lily-malta-passport-number-input>`

## Usage

From the Storybook story, `components/malta-passport-number-input.stories.ts`.

```html
<lily-malta-passport-number-input label="Passport Number"></lily-malta-passport-number-input>
```

## Format

7 numerical digits issued by the Civil Registration Directorate.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/malta-passport-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Maltese_passport
