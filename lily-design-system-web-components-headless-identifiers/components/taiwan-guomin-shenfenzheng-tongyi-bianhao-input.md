# TaiwanGuominShenfenzhengTongyiBianhaoInput

A headless input for entering Taiwan's National Identification Card Number.

- Element: `<lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-input>`

## Usage

From the Storybook story, `components/taiwan-guomin-shenfenzheng-tongyi-bianhao-input.stories.ts`.

```html
<lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-input
  label="National Identification Card Number"
></lily-taiwan-guomin-shenfenzheng-tongyi-bianhao-input>
```

## Format

One uppercase letter for the household-registration office, then nine digits. The first digit is 1 for a male and 2 for a female citizen (8 or 9 for a foreign resident), and the last digit is a check digit. The letter is converted to a two-digit number (A=10, B=11 and so on in the official order A-H, J-N, P-V, X, Y, W, Z, I, O), the eleven resulting digits are multiplied by the weights 1,9,8,7,6,5,4,3,2,1,1, and the sum must be a multiple of 10.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/taiwan-guomin-shenfenzheng-tongyi-bianhao-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Taiwan
