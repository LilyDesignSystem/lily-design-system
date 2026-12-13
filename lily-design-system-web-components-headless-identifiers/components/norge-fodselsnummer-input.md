# NorgeFodselsnummerInput

A headless input for entering Norway's Fødselsnummer.

- Element: `<lily-norge-fodselsnummer-input>`

## Usage

From the Storybook story, `components/norge-fodselsnummer-input.stories.ts`.

```html
<lily-norge-fodselsnummer-input label="Fødselsnummer"></lily-norge-fodselsnummer-input>
```

## Format

11 digits where the first 6 represent the date of birth (DDMMYY).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/norge-fodselsnummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Norway
