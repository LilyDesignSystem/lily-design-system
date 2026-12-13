# PortugalPassaporteInput

A headless input for entering Portugal's Passaporte.

- Element: `<lily-portugal-passaporte-input>`

## Usage

From the Storybook story, `components/portugal-passaporte-input.stories.ts`.

```html
<lily-portugal-passaporte-input label="Passaporte"></lily-portugal-passaporte-input>
```

## Format

1 letter [A-Z] and 6 digits [0-9].

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/portugal-passaporte-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Portuguese_passport
