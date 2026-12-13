# UnitedStatesSocialSecurityNumberInput

A headless input for entering a US Social Security number.

- Element: `<lily-united-states-social-security-number-input>`

## Usage

From the Storybook story, `components/united-states-social-security-number-input.stories.ts`.

```html
<lily-united-states-social-security-number-input
  label="Social Security number"
></lily-united-states-social-security-number-input>
```

## Format

9 digits grouped as XXX-XX-XXXX.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, pattern, and inputmode, which this component always sets itself per its canonical contract: autocomplete="off" to protect the sensitive identifier, pattern="[0-9]{3}-[0-9]{2}-[0-9]{4}" and inputmode="numeric" for the documented XXX-XX-XXXX format).

## References

- `components/united-states-social-security-number-input/index.md` (canonical contract)
- https://www.ssa.gov/employer/randomization.html
