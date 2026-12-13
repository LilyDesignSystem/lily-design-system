# AustraliaIndividualHealthcareIdentifierView

A headless read-only display of Australia's Individual Healthcare Identifier (IHI).

- Element: `<lily-australia-individual-healthcare-identifier-view>`

## Usage

From the Storybook story, `components/australia-individual-healthcare-identifier-view.stories.ts`.

```html
<lily-australia-individual-healthcare-identifier-view
  label="Individual Healthcare Identifier"
  value="8003608833357361"
></lily-australia-individual-healthcare-identifier-view>
```

## Format

16 digits assigned by the Healthcare Identifiers Service.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/australia-individual-healthcare-identifier-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/My_Health_Record
