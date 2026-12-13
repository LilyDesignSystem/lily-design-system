# CeskoRodneCisloInput

A headless input for entering Czech Republic's Rodné číslo (RČ).

- Element: `<lily-cesko-rodne-cislo-input>`

## Usage

From the Storybook story, `components/cesko-rodne-cislo-input.stories.ts`.

```html
<lily-cesko-rodne-cislo-input label="Rodné Číslo"></lily-cesko-rodne-cislo-input>
```

## Format

nine or ten digits in the format YYXXDD/SSSC where XX=MM for males and MM+50 for females; the ten-digit form ends in a check digit and is usually divisible by 11.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/cesko-rodne-cislo-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Czech_Republic
