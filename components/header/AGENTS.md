# Header

## Metadata

- Component: header
- PascalCase: Header
- Description: a page or section header area
- Purpose: Marks the introductory region of a page or section, with its title and navigation.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <header>
- CSS class: .header
- Interactive: no

## Key Behaviors

- Renders a single `<header>` element as a semantic landmark
- Uses an optional `aria-label` to provide an accessible name, which is helpful when a page has multiple header regions
- Uses slot for the `children` prop
- Spreads `restProps` onto the header element for consumer extensibility

## ARIA

- `aria-label={label}` -- optionally provides an accessible name for the header landmark, useful when multiple headers exist on a page to help screen reader users distinguish between them
- The `<header>` element implicitly has `role="banner"` when it is a direct child of `<body>`, providing a page-level landmark

## Keyboard

- No keyboard interactions — this is a passive element

## Props

- `label`: string (default: undefined) -- optional accessible name applied via `aria-label`, useful for distinguishing multiple headers
- `children`: slot (required) -- content rendered inside the header element
- `...restProps`: unknown -- additional attributes spread onto the header element

## Acceptance Criteria

- [ ] Renders <header> element with class="header"
- [ ] Has aria-label attribute
- [ ] Has role="banner"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .header in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/header.html
- MDN header element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/header
- WAI-ARIA Banner Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/

## Styles

- Inverse header: `--lily-header-link-color` colours the header's links at rest, on hover, pressed and visited; the themes colour links that carry a `*-link` class, so a bare `<a>` keeps the adopter's colours.
- Inverse header navigation (tasks.md P96-T24): in the NHS Wales DHCW themes a header's navigation links follow
  `--lily-header-link-color` at rest, visited, hovered and pressed, and the current page `--lily-header-color`, on the staff
  navy `#1b365d` and the public blue `#325083` alike; a focused link keeps the yellow block in every state. Checked by
  screenshot in Svelte's `browser-tests/inverse-header-visited.browser.ts`, since a browser hides a visited colour from script.
- Inverse header (the Roadmaps audit, 2026-12-16): with a Lily theme, `--lily-header-background`, `--lily-header-color` and `--lily-header-link-color` on `.header` draw a band in the brand colour; set `--lily-focus-ring` there too when the page's ring is below 3:1 on the band. Unset, the header is as before.
