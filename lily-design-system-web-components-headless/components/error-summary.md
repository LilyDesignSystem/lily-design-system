# ErrorSummary

A consolidated list of form validation errors, following the GOV.UK / NHS England error summary pattern: a `<div role="alert">` labelled by its own heading, focusable programmatically (but not via Tab) so the consumer can move focus there after a failed submission. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-error-summary>`

## Usage

From the Storybook story, `components/error-summary.stories.ts`.

```html
<lily-error-summary title="There is a problem"
  ><ul>
    <li><a href="#name">Enter your name</a></li>
    <li><a href="#email">Enter a valid email address</a></li>
  </ul></lily-error-summary
>
```

## Attributes

- `title` — REQUIRED. Heading text (e.g. "There is a problem"), rendered in an `<h2>`.

The consumer's children (typically a `<ul>` of linked errors) are moved after the heading, once, at connect time.

## References

- `components/error-summary/index.md` (canonical contract)
- GOV.UK Error Summary: https://design-system.service.gov.uk/components/error-summary/
- WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
