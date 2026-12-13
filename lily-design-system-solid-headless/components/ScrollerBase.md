# ScrollerBase

A low-level scroll-position tracking primitive for scrollytelling. Renders a `<div>` whose direct children are treated as steps; reports the index of the currently active step (via IntersectionObserver) and the overall scroll progress (0 at the top of the scroller, 1 at the bottom) through optional callbacks.

The trigger line for "active step" is positioned at `offset` * viewport height from the top of the viewport (0=top, 0.5=center, 1=bottom).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label for the scrollable region.
- `offset` — number, default 0.5. Trigger position within the viewport.
- `onIndexChange` — callback, optional. Called when the active step index changes.
- `onProgressChange` — callback, optional. Called when the scroll progress changes.
- `children` — JSX.Element, required. Step elements.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- aria-label exposes the scroll region (when label provided)
