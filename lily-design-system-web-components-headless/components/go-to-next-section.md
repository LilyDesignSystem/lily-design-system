# GoToNextSection

A link that takes users to the next section of the current page. Renders an `<a>` linking to a section anchor on the same page; the href provides the destination and the link text provides the accessible name (native anchor semantics — no separate aria-label is needed).

- Element: `<lily-go-to-next-section>`

## Usage

From the Storybook story, `components/go-to-next-section.stories.ts`.

```html
<lily-go-to-next-section
  href="#section-3"
  label="Next: Pricing"
></lily-go-to-next-section>
```

## Attributes

- `href` — REQUIRED. Anchor URL of the next section, typically "#section-id".
- `label` — REQUIRED. Visible link text.
- `...rest` — spread onto the `<a>`.

## References

- `components/go-to-next-section/index.md` (canonical contract)
