# PrathetThaiLekPrajamTuaPrachachonView

A headless read-only display of Thailand's เลขประจำตัวประชาชน (National ID).

- Element: `<lily-prathet-thai-lek-prajam-tua-prachachon-view>`

## Usage

From the Storybook story, `components/prathet-thai-lek-prajam-tua-prachachon-view.stories.ts`.

```html
<lily-prathet-thai-lek-prajam-tua-prachachon-view
  label="เลขประจำตัวประชาชน (National ID)"
  value="1234567890123"
></lily-prathet-thai-lek-prajam-tua-prachachon-view>
```

## Format

Thirteen digits: category, office, serial, Modulus-11 check digit, disambiguators.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/prathet-thai-lek-prajam-tua-prachachon-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Thailand
