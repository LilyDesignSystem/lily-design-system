# InsetText

A `<div role="note">` block distinguishing indented content from surrounding text (GOV.UK / NHS England "inset text" pattern). The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-inset-text>`

## Usage

From the Storybook story, `components/inset-text.stories.ts`.

```html
<lily-inset-text><p>It can take up to 8 weeks to process your application.</p></lily-inset-text>
```

## Attributes

none beyond the base class + rest-props (already present on the host). A role you write is kept: `role="region"` with a name, or `role="none"` where the text is not a note.

## References

- `components/inset-text/index.md` (canonical contract)
- WAI-ARIA Note Role: https://www.w3.org/TR/wai-aria-1.2/#note
- GOV.UK Inset Text: https://design-system.service.gov.uk/components/inset-text/
- NHS England Inset Text: https://service-manual.nhs.uk/design-system/components/inset-text
