# CymruRhifYGwasanaethIechydGwladolInput

A headless input for entering Wales's Rhif y Gwasanaeth Iechyd Gwladol (Rhif GIG).

- Element: `<lily-cymru-rhif-y-gwasanaeth-iechyd-gwladol-input>`

## Usage

From the Storybook story, `components/cymru-rhif-y-gwasanaeth-iechyd-gwladol-input.stories.ts`.

```html
<lily-cymru-rhif-y-gwasanaeth-iechyd-gwladol-input
  label="Rhif y Gwasanaeth Iechyd Gwladol"
></lily-cymru-rhif-y-gwasanaeth-iechyd-gwladol-input>
```

## Format

10 digits in 3-3-4 format with a Modulus-11 check digit (shared with England and the Isle of Man).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/cymru-rhif-y-gwasanaeth-iechyd-gwladol-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/NHS_number
