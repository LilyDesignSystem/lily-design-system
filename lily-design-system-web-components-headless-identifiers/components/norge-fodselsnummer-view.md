# NorgeFodselsnummerView

A headless read-only display of Norway's Fødselsnummer.

- Element: `<lily-norge-fodselsnummer-view>`

## Usage

From the Storybook story, `components/norge-fodselsnummer-view.stories.ts`.

```html
<lily-norge-fodselsnummer-view
  label="Fødselsnummer"
  value="01129012345"
></lily-norge-fodselsnummer-view>
```

## Format

11 digits where the first 6 represent the date of birth (DDMMYY).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/norge-fodselsnummer-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Norway
