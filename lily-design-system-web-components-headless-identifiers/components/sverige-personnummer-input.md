# SverigePersonnummerInput

A headless input for entering Sweden's Personnummer.

- Element: `<lily-sverige-personnummer-input>`

## Usage

From the Storybook story, `components/sverige-personnummer-input.stories.ts`.

```html
<lily-sverige-personnummer-input label="Personnummer"></lily-sverige-personnummer-input>
```

## Format

12 digits in the format CCYYMMDDZZZQ: CCYYMMDD is the date of birth, ZZZ a serial (odd male, even female), and Q a Luhn check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/sverige-personnummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Personal_identity_number_(Sweden)
