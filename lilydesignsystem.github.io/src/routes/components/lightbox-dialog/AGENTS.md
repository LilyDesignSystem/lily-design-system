# LightboxDialog

## Metadata

- Component: lightbox-dialog
- PascalCase: LightboxDialog
- Description: a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery
- Purpose: Shows one picture at full size over the page, with a way to close it and, for a gallery, to move to the previous and next picture.
- Status: experimental — added 2026-12-09; not yet exercised with a screen reader
- HTML tag: <dialog>
- CSS class: .lightbox-dialog
- Interactive: yes

## Key Behaviors

- Renders, while open, a `<dialog>` holding `lightbox-dialog-close`, a `lightbox-dialog-figure` with the picture and an optional `lightbox-dialog-caption`, then optional `lightbox-dialog-previous` and `lightbox-dialog-next` buttons
- Opens with `showModal()`: the page behind is inert, Tab stays inside, Escape closes, and focus returns to the opener
- Previous and next only report; the consumer swaps the picture and the label, and decides whether to wrap round at the ends
- Loads, zooms and pans nothing: the consumer supplies the full-size picture

## ARIA

- A native `<dialog>` opened with `showModal()`, named by `label`, with `aria-modal="true"`: the page behind is inert
- The picture is the consumer's, with its own text alternative; the caption is a `<figcaption>` in a `<figure>`
- The close button comes first, so it takes focus when the dialog opens
- Changing `label` with the picture tells a screen reader which picture is shown

## Keyboard

- Tab and Shift+Tab: move between the close, previous and next buttons; focus stays in the dialog
- Escape: close; focus returns to the element that opened it
- ArrowLeft and ArrowRight: the previous and next picture, swapped in right-to-left; Alt, Ctrl and Meta arrows are left to the browser
- Enter or Space on a button: close, previous or next

## Props

- `label`: string (required) -- the dialog's name, such as "Harbour at dawn, photo 3 of 12"
- `closeLabel`: string (required) -- the close button's text, such as "Close"
- `open`: boolean (default: false, bindable) -- the dialog is open. Web Components: the `open` attribute. Angular: `[(open)]`. Blazor: `@bind-Open`
- `previousLabel`: string (optional) -- a previous button with this text, and ArrowLeft (ArrowRight in right-to-left), call `onPrevious`
- `nextLabel`: string (optional) -- a next button with this text, and ArrowRight (ArrowLeft in right-to-left), call `onNext`
- `onPrevious`, `onNext`: callbacks (optional) -- show the previous or next picture by changing the children and `label`. Web Components and HTML: `previous` and `next` events. Angular: `previous` and `next` outputs. Blazor: `OnPrevious` and `OnNext`
- `children`: slot (required) -- the picture, such as an `<img alt>` or a `picture`
- `caption`: slot (optional) -- the caption, in a `<figcaption>`. Web Components: a child with the `caption` attribute. Angular: `[caption]`. Nunjucks: `captionHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<dialog>`
- Closing (fixed): the close button and Escape close it and set `open` to false; a click outside does not, unless the consumer passes `closedby="any"`.

## Native platform

- Decision: native
- Uses: <dialog> showModal() via this catalog's modal dialog helper, as `dialog` and `sheet` do
- Could use: command="show-modal" on the consumer's thumbnail button
- Notes: Added 2026-12-09 (P71-T3). The open prop stays the source of truth, as for dialog. Lily sets no closedby; an adopter who wants a click on the backdrop to close it can pass closedby="any" through the rest props.
- Source: `spec/competitive-position/native-primitives.tsv` (P16-T4)

## Acceptance Criteria

- [ ] Renders a `<dialog>` with class="lightbox-dialog", named by `label`, opened with `showModal()`
- [ ] Close, Escape, and the arrow keys (mirrored in right-to-left) work
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- No zoom, pan or swipe: a large picture can scroll inside the dialog in the consumer's CSS, and the browser's own zoom still works.
- At the first or last picture, wrap round or leave out `previousLabel` or `nextLabel`. Never disable the button that has focus, which would lose it.

### Disabled controls

The close, previous and next buttons are never disabled. Leave a button out instead of disabling it.

## References

- Documentation: index.md
- CSS class: .lightbox-dialog in css-style-sheet-template.css
- WAI-ARIA Authoring Practices, Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
- MDN, the dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
