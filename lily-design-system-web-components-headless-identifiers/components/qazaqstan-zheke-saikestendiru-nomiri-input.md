# QazaqstanZhekeSaikestendiruNomiriInput

A headless input for entering Kazakhstan's Individual Identification Number (IIN).

- Element: `<lily-qazaqstan-zheke-saikestendiru-nomiri-input>`

## Usage

From the Storybook story, `components/qazaqstan-zheke-saikestendiru-nomiri-input.stories.ts`.

```html
<lily-qazaqstan-zheke-saikestendiru-nomiri-input
  label="Individual Identification Number (IIN)"
></lily-qazaqstan-zheke-saikestendiru-nomiri-input>
```

## Format

Twelve digits: the date of birth as YYMMDD, a digit for century and sex, a four-digit serial and a check digit. The check digit is the sum of the first eleven digits times the weights 1 to 11, modulo 11; if that is 10, repeat with the weights 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2, and if it is 10 again the number is not issued.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/qazaqstan-zheke-saikestendiru-nomiri-input/index.md` (canonical contract)
- https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Kazakhstan-TIN.pdf
