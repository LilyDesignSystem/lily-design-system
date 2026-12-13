# PolskaNumerIdentyfikacjiPodatkowejInput

A headless input for entering Poland's Numer Identyfikacji Podatkowej (NIP).

- Element: `<lily-polska-numer-identyfikacji-podatkowej-input>`

## Usage

From the Storybook story, `components/polska-numer-identyfikacji-podatkowej-input.stories.ts`.

```html
<lily-polska-numer-identyfikacji-podatkowej-input
  label="Numer Identyfikacji Podatkowej (NIP)"
></lily-polska-numer-identyfikacji-podatkowej-input>
```

## Format

10 numeric digits used for tax identification.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/polska-numer-identyfikacji-podatkowej-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Poland
