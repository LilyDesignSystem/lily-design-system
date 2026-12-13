# SlovenskoPasInput

A headless input for entering Slovakia's Pas.

- Element: `<lily-slovensko-pas-input>`

## Usage

From the Storybook story, `components/slovensko-pas-input.stories.ts`.

```html
<lily-slovensko-pas-input label="Pas"></lily-slovensko-pas-input>
```

## Format

9 characters in the format XXNNNNNNN: 2 block letters and 7 digits; valid for 10 years.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/slovensko-pas-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Slovak_passport
