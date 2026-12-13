# MalaysiaKadPengenalanView

A headless read-only display of Malaysia's MyKad Number (NRIC).

- Element: `<lily-malaysia-kad-pengenalan-view>`

## Usage

From the Storybook story, `components/malaysia-kad-pengenalan-view.stories.ts`.

```html
<lily-malaysia-kad-pengenalan-view
  label="MyKad Number (NRIC)"
  value="900101-14-5678"
></lily-malaysia-kad-pengenalan-view>
```

## Format

Twelve digits, usually written YYMMDD-PB-NNNG: the date of birth (year, month, day), a two-digit code for the place of birth (a state or a country), and a four-digit serial whose last digit is odd for a male and even for a female. There is no check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/malaysia-kad-pengenalan-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Malaysia
