# SummaryBox

A boxed `<aside>` callout highlighting key takeaways or next steps from a longer page, with a required heading rendered as a real `<h3>` and a body region for the consumer's light-DOM children.

- Element: `<lily-summary-box>`

## Usage

From the Storybook story, `components/summary-box.stories.ts`.

```html
<lily-summary-box heading="Key takeaways"
  ><ul>
    <li>Eligibility extends to all citizens 18 and older.</li>
    <li>Applications are reviewed within 10 business days.</li>
  </ul></lily-summary-box
>
```

## Attributes

- `heading` — REQUIRED. Box heading text, rendered in `<h3 class="summary-box-heading">`.
- `label` — optional. aria-label override; defaults to the heading text.

## References

- `components/summary-box/index.md` (canonical contract)
- US Web Design System Summary Box: https://designsystem.digital.gov/components/summary-box/
