# ItaliaCodiceFiscaleInput

A headless input for entering Italy's Codice fiscale (CF).

- Element: `<lily-italia-codice-fiscale-input>`

## Usage

From the Storybook story, `components/italia-codice-fiscale-input.stories.ts`.

```html
<lily-italia-codice-fiscale-input label="Codice Fiscale"></lily-italia-codice-fiscale-input>
```

## Format

16 alphanumeric characters: 3 from the surname, 3 from the given name, 5 encoding date of birth and sex, 4 encoding place of birth, and 1 check character.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/italia-codice-fiscale-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Italian_fiscal_code
