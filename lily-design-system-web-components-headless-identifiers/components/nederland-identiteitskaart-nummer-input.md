# NederlandIdentiteitskaartNummerInput

A headless input for entering the Netherlands's Identiteitskaart Nummer.

- Element: `<lily-nederland-identiteitskaart-nummer-input>`

## Usage

From the Storybook story, `components/nederland-identiteitskaart-nummer-input.stories.ts`.

```html
<lily-nederland-identiteitskaart-nummer-input
  label="Identiteitskaart Nummer"
></lily-nederland-identiteitskaart-nummer-input>
```

## Format

9 characters following the same format as the passport number; 'O' is disallowed but '0' is permitted.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/nederland-identiteitskaart-nummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Dutch_identity_card
