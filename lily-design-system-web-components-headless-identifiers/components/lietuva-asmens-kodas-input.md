# LietuvaAsmensKodasInput

A headless input for entering Lithuania's Asmens kodas.

- Element: `<lily-lietuva-asmens-kodas-input>`

## Usage

From the Storybook story, `components/lietuva-asmens-kodas-input.stories.ts`.

```html
<lily-lietuva-asmens-kodas-input label="Asmens kodas"></lily-lietuva-asmens-kodas-input>
```

## Format

11 digits in the format GYYMMDDNNNC: G encodes sex and century (4 or 6 women, 3 or 5 men), YYMMDD is the date of birth, NNN is a serial, C is the check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/lietuva-asmens-kodas-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Lithuania
