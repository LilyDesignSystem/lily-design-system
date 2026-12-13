# BulgariaEdinenGrazhdanskiNomerView

A headless read-only display of Bulgaria's Единен граждански номер / Edinen grazhdanski nomer (EGN).

- Element: `<lily-bulgaria-edinen-grazhdanski-nomer-view>`

## Usage

From the Storybook story, `components/bulgaria-edinen-grazhdanski-nomer-view.stories.ts`.

```html
<lily-bulgaria-edinen-grazhdanski-nomer-view
  label="Edinen Grazhdanski Nomer"
  value="7523169263"
></lily-bulgaria-edinen-grazhdanski-nomer-view>
```

## Format

10 digits: the first 6 are the date of birth (YYMMDD), the next 3 encode area and birth order (ninth digit even for boy, odd for girl), and the tenth is a check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/bulgaria-edinen-grazhdanski-nomer-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Unique_citizenship_number
