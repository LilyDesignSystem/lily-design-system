# DanmarkPersonnummerInput

A headless input for entering Denmark's Personnummer (CPR-nummer) (CPR).

- Element: `<lily-danmark-personnummer-input>`

## Usage

From the Storybook story, `components/danmark-personnummer-input.stories.ts`.

```html
<lily-danmark-personnummer-input label="Personnummer"></lily-danmark-personnummer-input>
```

## Format

10 digits in the format DDMMYYXXXX where the first 6 are the date of birth (DDMMYY).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/danmark-personnummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identification_number_(Denmark)
