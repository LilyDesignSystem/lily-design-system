# Scroller

## Metadata

- Component: scroller
- PascalCase: Scroller
- Description: a scrollytelling container with step-based foreground and background composition
- Purpose: Tells a story in steps, changing a background as the reader scrolls.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .scroller
- Interactive: yes

## Key Behaviors

- Background content sticks in viewport while foreground steps scroll over it
- Current step index drives background content changes
- Builds on ScrollerBase primitive
- Background uses position: sticky; foreground overlays with pointer-events: none on non-interactive areas
- Steps can contain any content (text, images, charts)
- Inspired by Reuters Graphics Scroller component

## ARIA

- `role="group"` with `aria-label` on container, because a plain `<div>` cannot be named
- `aria-live="polite"` on background for screen reader updates

## Keyboard

- Standard scroll behavior
- Tab navigates focusable content within steps

## Props

- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `children`: slot (required) -- foreground step content
- `background`: slot (required) -- sticky background content that changes with steps
- `offset`: number (default: 0.5) -- viewport offset where step triggers
- `index`: number (bindable, default: 0) -- current active step index
- `progress`: number (bindable, default: 0) -- overall scroll progress (0-1)
- `label`: string (optional) -- accessible label for the scroller region
- `...restProps`: Any additional HTML attributes

## Composition

- Uses ScrollerBase internally as the scroll-tracking primitive

## Acceptance Criteria

- [ ] Renders <div> element with class="scroller"
- [ ] Has role="group" and aria-label when label prop is provided
- [ ] Background content sticks while foreground scrolls
- [ ] Exposes bindable index and progress values
- [ ] Uses ScrollerBase internally
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS -- fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .scroller in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/scroller.html
- Reuters Graphics Scroller
- Scrollytelling best practices
