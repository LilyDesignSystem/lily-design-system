# ScreenReaderSpan

## Metadata

- Component: screen-reader-span
- PascalCase: ScreenReaderSpan
- Description: a visually hidden span of text intended for screen readers to provide more descriptive labels
- Purpose: Adds text that only screen readers hear, such as which item a link is about.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <span>
- CSS class: .screen-reader-span
- Interactive: no

## Key Behaviors

- Uses `<span>` element with visually-hidden CSS pattern
- Content is visible only to screen readers
- Remains in the accessibility tree
- Put the space between visible text and the hidden text outside the span, as a literal space (`Change{" "}<ScreenReaderSpan>name</ScreenReaderSpan>`, or `Change <span class="screen-reader-span">name</span>` in HTML). A space inside the span is dropped by some screen readers: Orca read "Changename" (tasks.md P93-T5).

## ARIA

- No ARIA attributes needed -- the text content itself provides the accessible information

## Keyboard

- None -- screen reader spans are informational, not interactive

## Props

- `children`: slot (required) -- the text content for screen readers
- `...restProps`: Any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <span> element with class="screen-reader-span"
- [ ] Content is in the accessibility tree
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero visual presence

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .screen-reader-span in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/screen-reader-span.html
- WebAIM: https://webaim.org/techniques/css/invisiblecontent/
