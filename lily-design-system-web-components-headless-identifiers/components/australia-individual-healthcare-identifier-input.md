# AustraliaIndividualHealthcareIdentifierInput

A headless input for entering Australia's Individual Healthcare Identifier (IHI).

- Element: `<lily-australia-individual-healthcare-identifier-input>`

## Usage

From the Storybook story, `components/australia-individual-healthcare-identifier-input.stories.ts`.

```html
<lily-australia-individual-healthcare-identifier-input
  label="Individual Healthcare Identifier"
></lily-australia-individual-healthcare-identifier-input>
```

## Format

16 digits assigned by the Healthcare Identifiers Service.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/australia-individual-healthcare-identifier-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/My_Health_Record
