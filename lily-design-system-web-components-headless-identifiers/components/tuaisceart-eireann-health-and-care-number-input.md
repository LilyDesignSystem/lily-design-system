# TuaisceartEireannHealthAndCareNumberInput

A headless input for entering Tuaisceart Éireann (Northern Ireland)'s Health and Care (H&C) Number, a unique national healthcare identifier.

- Element: `<lily-tuaisceart-eireann-health-and-care-number-input>`

## Usage

From the Storybook story, `components/tuaisceart-eireann-health-and-care-number-input.stories.ts`.

```html
<lily-tuaisceart-eireann-health-and-care-number-input
  label="Health and Care (H&amp;C) Number"
></lily-tuaisceart-eireann-health-and-care-number-input>
```

## Format

pattern XXX XXX XXXX ([0-9]{3} [0-9]{3} [0-9]{4}).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/tuaisceart-eireann-health-and-care-number-input/index.md` (canonical contract)
