# SlovenskoRodneCisloInput

A headless input for entering Slovakia's Rodné číslo (RČ).

- Element: `<lily-slovensko-rodne-cislo-input>`

## Usage

From the Storybook story, `components/slovensko-rodne-cislo-input.stories.ts`.

```html
<lily-slovensko-rodne-cislo-input label="Rodné číslo (RČ)"></lily-slovensko-rodne-cislo-input>
```

## Format

10 digits in the form YYMMDDCCCX where MM is 01-12 for males and 51-62 for females; X is a check digit and the whole number is divisible by 11.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/slovensko-rodne-cislo-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Slovakia
