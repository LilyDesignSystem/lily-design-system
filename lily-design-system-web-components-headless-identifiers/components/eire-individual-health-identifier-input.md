# EireIndividualHealthIdentifierInput

A headless input for entering Eire's Individual Health Identifier (IHI), a unique national healthcare identifier.

- Element: `<lily-eire-individual-health-identifier-input>`

## Usage

From the Storybook story, `components/eire-individual-health-identifier-input.stories.ts`.

```html
<lily-eire-individual-health-identifier-input
  label="Individual Health Identifier (IHI)"
></lily-eire-individual-health-identifier-input>
```

## Format

10 digits (pattern [0-9]{10}).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/eire-individual-health-identifier-input/index.md` (canonical contract)
