# NederlandPaspoortNummerInput

A headless input for entering the Netherlands's Paspoort Nummer.

- Element: `<lily-nederland-paspoort-nummer-input>`

## Usage

From the Storybook story, `components/nederland-paspoort-nummer-input.stories.ts`.

```html
<lily-nederland-paspoort-nummer-input
  label="Paspoort Nummer"
></lily-nederland-paspoort-nummer-input>
```

## Format

9 characters: positions 1-2 [A-Z] except 'O', positions 3-8 [A-Z 0-9] except 'O', position 9 [0-9].

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/nederland-paspoort-nummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Dutch_passport
