# NihonKojinBangoInput

A headless input for entering Japan's Individual Number / My Number (マイナンバー).

- Element: `<lily-nihon-kojin-bango-input>`

## Usage

From the Storybook story, `components/nihon-kojin-bango-input.stories.ts`.

```html
<lily-nihon-kojin-bango-input
  label="Individual Number / My Number (マイナンバー)"
></lily-nihon-kojin-bango-input>
```

## Format

Twelve digits, issued to every resident of Japan since 2016. The twelfth digit is a check digit: the first eleven digits are each multiplied by a position-dependent weight (6,5,4,3,2 for positions 1-5; 7,6,5,4,3,2 for positions 6-11), summed, taken Modulus-11, and the remainder subtracted from 11 (remainders of 0 or 1 both yield a check digit of 0).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/nihon-kojin-bango-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Individual_Number
