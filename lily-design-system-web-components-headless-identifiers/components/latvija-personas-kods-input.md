# LatvijaPersonasKodsInput

A headless input for entering Latvia's Personas kods.

- Element: `<lily-latvija-personas-kods-input>`

## Usage

From the Storybook story, `components/latvija-personas-kods-input.stories.ts`.

```html
<lily-latvija-personas-kods-input label="Personas kods"></lily-latvija-personas-kods-input>
```

## Format

11 digits in the form DDMMYY-CZZZZ where the first 6 are the date of birth (DDMMYY) and C encodes the century (0 = 19th, 1 = 20th, 2 = 21st).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/latvija-personas-kods-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Latvia
