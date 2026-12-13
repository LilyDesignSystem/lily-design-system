# GoToPreviousSection

A link that takes users to the previous section of the current page. Renders an `<a>` linking to a section anchor on the same page; the href provides the destination and the link text provides the accessible name (native anchor semantics — no separate aria-label is needed).

- Element: `<lily-go-to-previous-section>`

## Usage

From the Storybook story, `components/go-to-previous-section.stories.ts`.

```html
<lily-go-to-previous-section
  href="#section-1"
  label="Previous: Overview"
></lily-go-to-previous-section>
```

## Attributes

- `href` — REQUIRED. Anchor URL of the previous section, typically "#section-id".
- `label` — REQUIRED. Visible link text.
- `...rest` — spread onto the `<a>`.

## References

- `components/go-to-previous-section/index.md` (canonical contract)
