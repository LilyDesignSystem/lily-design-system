# Badge

## Metadata

- Component: badge
- PascalCase: Badge
- Description: a small label for counts, statuses, or categories
- Purpose: Shows a small count or status next to a name, such as the number of unread messages, in a way a screen reader reads with it.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <span>
- CSS class: .badge
- Interactive: no

## Key Behaviors

- A live region only when asked (tasks.md P85-T5, from the Roadmaps integration; breaking, approved 2026-12-15): `live` renders `<span role="status">`, which announces a change of its content; without it the badge is static, so a list of tags is not one live region per tag
- A static badge with a `label` is `role="img"`, so the label names it (`aria-label` is not allowed on a plain `<span>`); with neither, a plain `<span>`
- `data-type` attribute exposes variant for consumer CSS styling
- `aria-label` provides expanded context when badge text alone is insufficient
- Five semantic variants: default, info, success, warning, error
- Content is provided through child elements

## ARIA

- `role="status"` -- with `live` only: a polite live region that announces a change of the content (a count that goes up)
- `role="img"` -- a static badge with a `label`, which the label names as one element ("3 unread messages", not "3")
- `aria-label` -- the `label`, rendered only when set; never an empty `aria-label`

## Keyboard

- None -- badges are informational, not interactive

## Props

- `type`: "default" | "info" | "success" | "warning" | "error" (default: "default") -- badge variant for semantic meaning
- `label`: string (optional) -- accessible label for screen readers
- `live`: boolean (default: false) -- a polite live region, `role="status"`, for a badge whose content changes (`live="false"` or no attribute in Web Components; `Live` in Blazor; `live: true` in Nunjucks; `role="status"` written by hand in HTML and Alpine.js)
- `children`: slot (required) -- badge content (text, number, etc.)
- `...restProps`: Any additional HTML attributes passed to the `<span>` element

## Mobile

Decisions: [mobile/components-mobile.tsv](../../mobile/components-mobile.tsv) (`lily` on both). Tests: `lily-design-system-swift/Tests/LilyUITests`, `lily-design-system-kotlin/lily-compose/src/test`.

- Apple: `Badge(_:kind:label:)` in `LilyUI`: one element named by `label` or the text; a change of the text is announced politely (the web's role="status"). `kind` goes to the style. Style: `BadgeStyle`.
- Android: `LilyBadge(text, kind, label)` in `lily-compose` (named for Material 3's `Badge`): a polite live region named by `label` or the text.

## Acceptance Criteria

- [ ] Renders <span> element with class="badge"
- [ ] Has aria-label only when `label` is set
- [ ] Has role="status" only with `live`; role="img" when labelled and not live
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .badge in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/badge.html
