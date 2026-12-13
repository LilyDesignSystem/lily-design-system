# CareCard

A medical care instruction card with urgency levels (NHS England inspired). Renders a `<div role="group">` with an `<h2>` heading and body content, not a landmark, so a page of cards does not flood the landmark list.

- Element: `<lily-care-card>`

## Usage

From the Storybook story, `components/care-card.stories.ts`.

```html
<lily-care-card
  heading="Speak to a GP if:"
  type="non-urgent"
  ><ul>
    <li>you have had symptoms for more than 3 days</li>
  </ul></lily-care-card
>
```

## Attributes

- `type` — "non-urgent" | "urgent" | "immediate", default "non-urgent". Exposed as data-type.
- `heading` — REQUIRED. Heading text, rendered in an `<h2>`.
- `label` — optional. aria-label override; defaults to the heading text.

## References

- `components/care-card/index.md` (canonical contract)
- NHS England Care Cards: https://service-manual.nhs.uk/design-system/components/care-cards
