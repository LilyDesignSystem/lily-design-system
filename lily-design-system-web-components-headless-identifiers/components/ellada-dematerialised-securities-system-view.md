# ElladaDematerialisedSecuritiesSystemView

A headless read-only display of Greece's Dematerialised Securities System (DSS).

- Element: `<lily-ellada-dematerialised-securities-system-view>`

## Usage

From the Storybook story, `components/ellada-dematerialised-securities-system-view.stories.ts`.

```html
<lily-ellada-dematerialised-securities-system-view
  label="Dematerialised Securities System"
  value="1234567890"
></lily-ellada-dematerialised-securities-system-view>
```

## Format

10 digits linked to the investor's personal details (name, ID number, passport number, tax registration number) and managed by the Central Securities Depository of Greece.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/ellada-dematerialised-securities-system-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Central_Securities_Depository
