# IslandKennitalaInput

A headless input for entering Iceland's Kennitala.

- Element: `<lily-island-kennitala-input>`

## Usage

From the Storybook story, `components/island-kennitala-input.stories.ts`.

```html
<lily-island-kennitala-input label="Kennitala"></lily-island-kennitala-input>
```

## Format

10 digits where the first 6 are the date of birth (DDMMYY).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/island-kennitala-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Kennitala
