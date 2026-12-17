# RelatedContent

A complementary `<aside>` placed beside or after a piece of content, listing links to articles, guides, or service pages that the reader may want to look at next.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component renders the aside as a labelled landmark — its required heading is wired up via `aria-labelledby` — so screen reader users can navigate into and out of it as a discrete region. The link list itself is the consumer's responsibility: pass any markup through the children slot, whether that is a plain `<ul>`, `ContentsLink` items, or a richer composition. Heading level is configurable so the aside fits the page outline (e.g. `<h2>` next to the article body, `<h3>` inside a sidebar section).

Use it for "you might also be interested in…" patterns. For in-page section navigation use `ContentsNav`, and for the page's primary side navigation use `Sidebar`.

## Implementation Notes

- Renders an `<aside>` around its children: the consumer writes the heading, at the level the page needs, and the list of related links
- `label` names the `<aside>` landmark with `aria-label`; without it, point `aria-labelledby` at the heading the consumer writes
- Spreads `restProps` onto the root `<aside>`

## Props

| Prop           | Type            | Default | Description                      |
| -------------- | --------------- | ------- | -------------------------------- |
| `label`        | string          | —       | Accessible name of the `<aside>` |
| `children`     | slot (required) | —       | A heading and related links      |
| `...restProps` | HTML attributes | —       | Spread onto the root `<aside>`   |

## Usage

```html
<RelatedContent aria-labelledby="related-guidance">
  <h2 id="related-guidance">Related guidance</h2>
  <ul>
    <li><a href="/guide-a">Guide A</a></li>
    <li><a href="/guide-b">Guide B</a></li>
  </ul>
</RelatedContent>
```

## Keyboard Interactions

- Native anchor keyboard behaviour for each link

## ARIA

- `<aside>` is a complementary landmark and is announced as such by screen readers
- `aria-labelledby` ties the aside to its heading

## When to Use

- Surfacing supporting links beside or after a piece of content (articles, service pages, guides)
- Encouraging onward navigation without competing with the primary action

## When Not to Use

- Use `ContentsNav` for in-page section navigation
- Use `Sidebar` for full sidebar navigation

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.related-content` as the root class. No default styles are included.

## Related components

- `contents-nav` — in-page section navigation
- `sidebar` — full sidebar nav

## Known limitations

None known.

## References

- [MDN aside element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside)

---

Lily™ and Lily Design System™ are trademarks.
