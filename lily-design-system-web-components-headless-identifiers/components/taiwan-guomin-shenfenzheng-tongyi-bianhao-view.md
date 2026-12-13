# TaiwanGuominShenfenzhengTongyiBianhaoView

A headless read-only display of Taiwan's National Identification Card Number.

- Element: `<lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-view>`

## Usage

From the Storybook story, `components/taiwan-guomin-shenfenzheng-tongyi-bianhao-view.stories.ts`.

```html
<lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-view
  label="National Identification Card Number"
  value="A123456789"
></lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-view>
```

## Format

One uppercase letter for the household-registration office, then nine digits. The first digit is 1 for a male and 2 for a female citizen (8 or 9 for a foreign resident), and the last digit is a check digit. The letter is converted to a two-digit number (A=10, B=11 and so on in the official order A-H, J-N, P-V, X, Y, W, Z, I, O), the eleven resulting digits are multiplied by the weights 1,9,8,7,6,5,4,3,2,1,1, and the sum must be a multiple of 10.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/taiwan-guomin-shenfenzheng-tongyi-bianhao-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Taiwan
