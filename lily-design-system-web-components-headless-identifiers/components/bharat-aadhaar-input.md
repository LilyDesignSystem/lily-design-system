# BharatAadhaarInput

A headless input for entering India's Aadhaar (आधार).

- Element: `<lily-bharat-aadhaar-input>`

## Usage

From the Storybook story, `components/bharat-aadhaar-input.stories.ts`.

```html
<lily-bharat-aadhaar-input label="Aadhaar (आधार)"></lily-bharat-aadhaar-input>
```

## Format

Twelve digits, the first of which is never 0 or 1. The twelfth digit is a check digit computed with the Verhoeff algorithm, a checksum that detects every single-digit error and every adjacent-digit transposition. Issued by the Unique Identification Authority of India (UIDAI).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/bharat-aadhaar-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Aadhaar
