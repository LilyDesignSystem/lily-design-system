# InsetText

An inset text block used to distinguish content from the surrounding text, drawing attention to important information that a user needs to know. Commonly used in government and institutional design systems to highlight supplementary information, processing times, eligibility criteria, or important notices. Renders a `<div>` with role="note" for semantic supplementary content indication.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Content to display inside the inset text block.
- `...restProps` — additional HTML attributes spread onto the container div.

## Usage

```tsx
<InsetText>It can take up to 8 weeks to process.</InsetText>
```

```tsx
<InsetText>
  <p>You must apply before the deadline. Late applications will not be accepted.</p>
</InsetText>
```

## Keyboard

- None — this is a passive container with no interactive behavior

## Accessibility

- role="note" identifies the content as supplementary information
- Screen readers announce it with appropriate context as a note

## Internationalization

- All content comes through the children prop; no hardcoded user-facing strings

## References

- WAI-ARIA Note Role: https://www.w3.org/TR/wai-aria-1.2/#note
- GOV.UK Inset Text: https://design-system.service.gov.uk/components/inset-text/
- NHS England Inset Text: https://service-manual.nhs.uk/design-system/components/inset-text
