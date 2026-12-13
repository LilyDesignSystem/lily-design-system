# ItyopyaFaydaIdentificationNumberView

A headless read-only display of Ethiopia's Fayda Identification Number (FIN).

- Element: `<lily-ityopya-fayda-identification-number-view>`

## Usage

From the Storybook story, `components/ityopya-fayda-identification-number-view.stories.ts`.

```html
<lily-ityopya-fayda-identification-number-view
  label="Fayda Identification Number (FIN)"
  value="123456789012"
></lily-ityopya-fayda-identification-number-view>
```

## Format

Twelve digits issued by the National ID Program (NIDP). The number encodes no personal attributes and no check-digit algorithm is published, so only the length and digits can be checked. Do not confuse it with the six-digit Fayda alternative number used to link bank accounts.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/ityopya-fayda-identification-number-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Fayda_ID
