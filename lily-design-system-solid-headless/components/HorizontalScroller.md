# HorizontalScroller

A horizontally scrollable region. Renders a `<div role="region">` with tabindex=0 so keyboard users can focus the area, and handles ArrowLeft / ArrowRight to scroll horizontally inside it. Pointer / touch scrolling is left to the browser's native overflow behaviour (which the consumer enables via overflow-x: auto in CSS).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the scrollable region.
- `step` — number, default 100. Pixels to scroll per Arrow key press.
- `children` — JSX.Element, required. Horizontally arranged content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- role="region" + aria-label exposes the area as a labelled landmark
- tabindex=0 makes the scroll container focusable for keyboard users
- Arrow keys scroll horizontally for users who can't drag

## Keyboard use inside the region

The region handles Left, Right, Home and End when the region itself has focus. A text input inside it keeps those keys for editing. The region also leaves canceled events, composition and browser shortcuts alone. Scrolling is immediate when the operating system requests reduced motion or the document root has `data-motion="reduce"`.
