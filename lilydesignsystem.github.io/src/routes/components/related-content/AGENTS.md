# RelatedContent

## Metadata

- Component: related-content
- PascalCase: RelatedContent
- Description: a section providing links to related or supporting information
- Purpose: Lists links to further reading beside or after a piece of content.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <aside>
- CSS class: .related-content
- Interactive: no

## Key Behaviors

- Renders an `<aside>` around its children: the consumer writes the heading, at the level the page needs, and the list of related links
- `label` names the `<aside>` landmark with `aria-label`; without it, point `aria-labelledby` at the heading the consumer writes
- Spreads `restProps` onto the root `<aside>`

## ARIA

- `<aside>` is a complementary landmark and is announced as such by screen readers
- `aria-labelledby` ties the aside to its heading

## Keyboard

- Native anchor keyboard behaviour for each link

## Props

- `label`: string (default: —) — Accessible name of the `<aside>`
- `children`: slot (required) (default: —) — A heading and related links
- `...restProps`: HTML attributes (default: —) — Spread onto the root `<aside>`

## Acceptance Criteria

- [ ] Renders <aside> element with class="related-content"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: `.related-content` in css-style-sheet-template.css
- [MDN aside element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/aside)
