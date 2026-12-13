# ItyopyaFaydaIdentificationNumberInput

A headless input for entering Ethiopia's Fayda Identification Number (FIN).

- Element: `<lily-ityopya-fayda-identification-number-input>`

## Usage

From the Storybook story, `components/ityopya-fayda-identification-number-input.stories.ts`.

```html
<lily-ityopya-fayda-identification-number-input
  label="Fayda Identification Number (FIN)"
></lily-ityopya-fayda-identification-number-input>
```

## Format

Twelve digits issued by the National ID Program (NIDP). The number encodes no personal attributes and no check-digit algorithm is published, so only the length and digits can be checked. Do not confuse it with the six-digit Fayda alternative number used to link bank accounts.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ityopya-fayda-identification-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Fayda_ID
