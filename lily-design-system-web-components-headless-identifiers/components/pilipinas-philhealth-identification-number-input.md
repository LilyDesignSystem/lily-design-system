# PilipinasPhilhealthIdentificationNumberInput

A headless input for entering the Philippines' PhilHealth Identification Number (PIN).

- Element: `<lily-pilipinas-philhealth-identification-number-input>`

## Usage

From the Storybook story, `components/pilipinas-philhealth-identification-number-input.stories.ts`.

```html
<lily-pilipinas-philhealth-identification-number-input
  label="PhilHealth Identification Number (PIN)"
></lily-pilipinas-philhealth-identification-number-input>
```

## Format

Twelve-digit number assigned by the Philippine Health Insurance Corporation (PhilHealth) to every enrolled member, commonly displayed grouped as NN-NNNNNNNNN-N. No published check-digit algorithm; correctness is confirmed against PhilHealth's own membership records.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/pilipinas-philhealth-identification-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/PhilHealth
