# GhanaCardPersonalIdentificationNumberInput

A headless input for entering Ghana's Ghana Card PIN.

- Element: `<lily-ghana-card-personal-identification-number-input>`

## Usage

From the Storybook story, `components/ghana-card-personal-identification-number-input.stories.ts`.

```html
<lily-ghana-card-personal-identification-number-input
  label="Ghana Card PIN"
></lily-ghana-card-personal-identification-number-input>
```

## Format

A three-letter prefix (GHA for citizens), a hyphen, a run of digits and a hyphen before a final check character (GHA-123456789-1). Sources disagree on the length of the digit run (eight, nine or ten), and the National Identification Authority does not publish the check-character algorithm, so check the prefix and shape, not the checksum.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ghana-card-personal-identification-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Ghana_Card
