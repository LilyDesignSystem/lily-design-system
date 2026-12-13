# ElladaDematerialisedSecuritiesSystemInput

A headless input for entering Greece's Dematerialised Securities System (DSS).

- Element: `<lily-ellada-dematerialised-securities-system-input>`

## Usage

From the Storybook story, `components/ellada-dematerialised-securities-system-input.stories.ts`.

```html
<lily-ellada-dematerialised-securities-system-input
  label="Dematerialised Securities System"
></lily-ellada-dematerialised-securities-system-input>
```

## Format

10 digits linked to the investor's personal details (name, ID number, passport number, tax registration number) and managed by the Central Securities Depository of Greece.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ellada-dematerialised-securities-system-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Central_Securities_Depository
