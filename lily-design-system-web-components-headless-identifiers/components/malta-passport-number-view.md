# MaltaPassportNumberView

A headless read-only display of Malta's passport number.

- Element: `<lily-malta-passport-number-view>`

## Usage

From the Storybook story, `components/malta-passport-number-view.stories.ts`.

```html
<lily-malta-passport-number-view
  label="Passport Number"
  value="1234567"
></lily-malta-passport-number-view>
```

## Format

7 numerical digits issued by the Civil Registration Directorate.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/malta-passport-number-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Maltese_passport
