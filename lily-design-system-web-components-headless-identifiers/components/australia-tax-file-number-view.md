# AustraliaTaxFileNumberView

A headless read-only display of Australia's Tax File Number (TFN).

- Element: `<lily-australia-tax-file-number-view>`

## Usage

From the Storybook story, `components/australia-tax-file-number-view.stories.ts`.

```html
<lily-australia-tax-file-number-view
  label="Tax File Number (TFN)"
  value="123 456 782"
></lily-australia-tax-file-number-view>
```

## Format

Nine digits, written 123 456 782 (older numbers have eight). The digits are multiplied by the weights 1,4,3,7,5,8,6,9,10 and summed, and the sum must be a multiple of 11.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/australia-tax-file-number-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Australia
