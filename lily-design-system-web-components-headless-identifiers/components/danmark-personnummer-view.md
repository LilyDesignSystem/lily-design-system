# DanmarkPersonnummerView

A headless read-only display of Denmark's Personnummer (CPR-nummer) (CPR).

- Element: `<lily-danmark-personnummer-view>`

## Usage

From the Storybook story, `components/danmark-personnummer-view.stories.ts`.

```html
<lily-danmark-personnummer-view
  label="Personnummer"
  value="0101851234"
></lily-danmark-personnummer-view>
```

## Format

10 digits in the format DDMMYYXXXX where the first 6 are the date of birth (DDMMYY).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/danmark-personnummer-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identification_number_(Denmark)
