# Visible

An IntersectionObserver wrapper that exposes the element's viewport visibility state to the consumer through a render-prop child. Use it for lazy work that should only happen when an element is actually on screen (lazy-mounting heavy charts, deferring videos, kicking off animations).

The children prop is a function that receives the current visibility boolean and returns the content to render. Optional `once` mode stops observing after the first intersection — useful for one-shot reveal animations or "load when seen" patterns.

## Props

- `class` — string, optional. CSS class name.
- `once` — boolean, default false. Stop observing after first intersection.
- `threshold` — number, default 0. IntersectionObserver threshold (0..1).
- `rootMargin` — string, default "0px". IntersectionObserver rootMargin.
- `children` — (visible: boolean) => JSX.Element, required.
- `...restProps` — additional HTML attributes spread onto the `<div>`.
