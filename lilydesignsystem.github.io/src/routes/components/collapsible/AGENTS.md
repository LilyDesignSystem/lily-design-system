# Collapsible

## Metadata

- Component: collapsible
- PascalCase: Collapsible
- Description: a container that can be expanded or collapsed
- Purpose: Hides a section of content until someone opens it. Use it for detail most readers do not need.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <details>
- CSS class: .collapsible
- Interactive: yes

## Key Behaviors

- Uses native `<details>` and `<summary>` elements for built-in accessibility support
- The `open` prop uses two-way binding
- No custom ARIA attributes needed because native elements handle all announcements
- Spreads `restProps` onto the `<details>` element for consumer customization

## ARIA

- No custom ARIA attributes required -- native `<details>`/`<summary>` elements provide built-in expanded/collapsed state announcements to screen readers

## Keyboard

- Enter/Space: Toggle the disclosure open/closed (handled natively by `<summary>`)

## Props

- `summary`: string or markup (required) -- the clickable summary shown as the toggle trigger: text, or markup such as a heading, a chevron and a state badge (a snippet in Svelte, a node in React and Solid, the `summary` slot in Vue, an element marked `summary` in Angular, `SummaryContent` in Blazor; tasks.md P85-T7). Put actions beside it outside the `<details>`, never inside the `<summary>`, so pressing them never toggles it; to reveal a row before moving focus inside, set `open` first
- `open`: boolean (default: false) -- whether the content is expanded; bindable for two-way control
- `children`: slot (required) -- the collapsible content revealed when expanded
- Closing (fixed): only the summary (or the consumer's `open`) closes it; Escape and a click outside do not.

## Native platform

- Decision: native
- Uses: <details>/<summary>
- Could use: name attribute
- Notes: As details.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders <details> element with class="collapsible"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .collapsible in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/collapsible.html
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
