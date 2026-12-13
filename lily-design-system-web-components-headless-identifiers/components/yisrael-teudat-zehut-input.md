# YisraelTeudatZehutInput

A headless input for entering Israel's Teudat Zehut (תעודת זהות).

- Element: `<lily-yisrael-teudat-zehut-input>`

## Usage

From the Storybook story, `components/yisrael-teudat-zehut-input.stories.ts`.

```html
<lily-yisrael-teudat-zehut-input
  label="Teudat Zehut (תעודת זהות)"
></lily-yisrael-teudat-zehut-input>
```

## Format

Nine digits (left-padded with zeros when shorter), with the ninth a Luhn (Modulus-10) check digit: digits alternate between weights of 1 and 2 from the left, any doubled product over 9 has its own two digits summed, and the total must be a multiple of 10.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/yisrael-teudat-zehut-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Israeli_identity_card
