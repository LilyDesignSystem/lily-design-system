# Scroller

A scrollytelling container with a sticky `background` that updates as the foreground steps scroll past. Built on top of ScrollerBase: each direct child of the foreground area is a step that drives the active index, and the consumer renders different background content based on that index.

The component renders three regions inside the wrapper: .scroller-background — sticky; consumer styles position: sticky in CSS .scroller-foreground — the column containing scrollable step children

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label for the scroller region.
- `offset` — number, default 0.5. Step trigger position in the viewport.
- `onIndexChange` — callback, optional. Fired when active step changes.
- `onProgressChange` — callback, optional. Fired with overall progress 0..1.
- `children` — JSX.Element, required. Foreground step content.
- `background` — JSX.Element, required. Sticky background that changes with steps.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Accessibility

- aria-label on the wrapper (when label provided)
- aria-live="polite" on the background so screen readers are notified when the background visualisation changes
