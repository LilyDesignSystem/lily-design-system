# TuaisceartEireannHealthAndCareNumberView

A headless read-only display of Tuaisceart Éireann (Northern Ireland)'s Health and Care (H&C) Number, a unique national healthcare identifier.

- Element: `<lily-tuaisceart-eireann-health-and-care-number-view>`

## Usage

From the Storybook story, `components/tuaisceart-eireann-health-and-care-number-view.stories.ts`.

```html
<lily-tuaisceart-eireann-health-and-care-number-view
  label="Health and Care (H&amp;C) Number"
  value="123 456 7890"
></lily-tuaisceart-eireann-health-and-care-number-view>
```

## Format

pattern XXX XXX XXXX ([0-9]{3} [0-9]{3} [0-9]{4}).

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/tuaisceart-eireann-health-and-care-number-view/index.md` (canonical contract)
