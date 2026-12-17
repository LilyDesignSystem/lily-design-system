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
- Separate visible text from the hidden text with a no-break space first inside the span (`Change<ScreenReaderSpan>{"\u00a0"}name</ScreenReaderSpan>` in Svelte and JSX, `Change<span class="screen-reader-span">&nbsp;name</span>` in HTML and Razor). A plain space, before the span or inside it, is dropped from the text Chromium exposes, so Orca read "Changename"; only the no-break space survives (measured 2026-12-17, tasks.md P96-T37, correcting P93-T5; [speech separators](https://github.com/LilyDesignSystem/lily-design-system/blob/main/docs/patterns/speech-separators/index.md)). The component adds no separator of its own.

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
