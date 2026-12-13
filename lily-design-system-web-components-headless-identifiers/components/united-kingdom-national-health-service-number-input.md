# UnitedKingdomNationalHealthServiceNumberInput

A headless input for entering a UK NHS number.

- Element: `<lily-united-kingdom-national-health-service-number-input>`

## Usage

From the Storybook story, `components/united-kingdom-national-health-service-number-input.stories.ts`.

```html
<lily-united-kingdom-national-health-service-number-input
  label="NHS number"
></lily-united-kingdom-national-health-service-number-input>
```

## Format

10 digits grouped as XXX XXX XXXX.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, pattern, and inputmode, which this component always sets itself per its canonical contract: autocomplete="off" to protect the sensitive identifier, pattern="[0-9]{3} [0-9]{3} [0-9]{4}" and inputmode="numeric" for the documented XXX XXX XXXX format).

## References

- `components/united-kingdom-national-health-service-number-input/index.md` (canonical contract)
- https://www.nhs.uk/nhs-services/online-services/find-nhs-number/
