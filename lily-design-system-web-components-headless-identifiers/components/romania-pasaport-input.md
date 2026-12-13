# RomaniaPasaportInput

A headless input for entering Romania's Pașaport.

- Element: `<lily-romania-pasaport-input>`

## Usage

From the Storybook story, `components/romania-pasaport-input.stories.ts`.

```html
<lily-romania-pasaport-input label="Pașaport"></lily-romania-pasaport-input>
```

## Format

8 characters: positions 1-2 [A-Z] and positions 3-8 [0-9].

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/romania-pasaport-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Romanian_passport
