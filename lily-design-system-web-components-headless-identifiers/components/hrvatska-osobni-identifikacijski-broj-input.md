# HrvatskaOsobniIdentifikacijskiBrojInput

A headless input for entering Croatia's Osobni identifikacijski broj (OIB).

- Element: `<lily-hrvatska-osobni-identifikacijski-broj-input>`

## Usage

From the Storybook story, `components/hrvatska-osobni-identifikacijski-broj-input.stories.ts`.

```html
<lily-hrvatska-osobni-identifikacijski-broj-input
  label="Osobni identifikacijski broj (OIB)"
></lily-hrvatska-osobni-identifikacijski-broj-input>
```

## Format

11 digits — 10 random digits plus a check digit; permanent, unique, and assigned to every Croatian citizen and legal person.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/hrvatska-osobni-identifikacijski-broj-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identification_number_(Croatia)
