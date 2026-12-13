# DeutschlandKrankenversichertennummerInput

A headless input for entering Germany's Krankenversichertennummer (KVNR).

- Element: `<lily-deutschland-krankenversichertennummer-input>`

## Usage

From the Storybook story, `components/deutschland-krankenversichertennummer-input.stories.ts`.

```html
<lily-deutschland-krankenversichertennummer-input
  label="Krankenversichertennummer"
></lily-deutschland-krankenversichertennummer-input>
```

## Format

a random capital letter followed by eight random digits and a Luhn check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/deutschland-krankenversichertennummer-input/index.md` (canonical contract)
- https://de.wikipedia.org/wiki/Krankenversichertennummer
