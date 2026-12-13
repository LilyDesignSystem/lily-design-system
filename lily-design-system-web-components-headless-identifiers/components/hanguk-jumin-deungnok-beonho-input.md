# HangukJuminDeungnokBeonhoInput

A headless input for entering South Korea's Resident Registration Number (주민등록번호).

- Element: `<lily-hanguk-jumin-deungnok-beonho-input>`

## Usage

From the Storybook story, `components/hanguk-jumin-deungnok-beonho-input.stories.ts`.

```html
<lily-hanguk-jumin-deungnok-beonho-input
  label="Resident Registration Number (주민등록번호)"
></lily-hanguk-jumin-deungnok-beonho-input>
```

## Format

Thirteen digits, displayed as NNNNNN-NNNNNNN. The first six digits encode date of birth (YYMMDD); the seventh digit encodes sex and birth century; digits eight through eleven encode place of registration; the twelfth is a sequence number; the thirteenth is a Modulus-11 check digit over the preceding twelve.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/hanguk-jumin-deungnok-beonho-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Resident_registration_number
