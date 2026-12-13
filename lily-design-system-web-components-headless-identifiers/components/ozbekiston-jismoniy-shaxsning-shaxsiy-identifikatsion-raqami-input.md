# OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiInput

A headless input for entering Uzbekistan's Personal identification number (JShShIR / PINFL).

- Element: `<lily-ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input>`

## Usage

From the Storybook story, `components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input.stories.ts`.

```html
<lily-ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input
  label="Personal identification number (JShShIR / PINFL)"
></lily-ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input>
```

## Format

Fourteen digits in five groups (Cabinet of Ministers Resolution No. 177 of 2022): a first digit from 1 to 6 for sex and century of birth, then groups for the date of birth and the issuing district, a three-digit sequence and a final check digit. The check-digit formula is not published, so check the length, the digits and the first digit's range.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input/index.md` (canonical contract)
- https://kun.uz/en/news/2026/01/26/how-to-find-your-pinfl
