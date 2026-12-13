# Visible

An IntersectionObserver wrapper that exposes element visibility state. Renders a `<div>`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

DEVIATION FLAG: the framework ports pass the visibility boolean to a render-prop/snippet `children` callback — there is no equivalent primitive here. This port instead reflects visibility as `data-visible` (matching this catalog's data-attribute convention, AGENTS/headless.md) and fires a bubbling, composed "lily-visibility-change" CustomEvent<{ visible: boolean }> on every change, so a consumer can drive lazy loading / animations / analytics either from CSS (`[data-visible="true"]`) or from the event.

- Element: `<lily-visible>`

## Usage

From the Storybook story, `components/visible.stories.ts`.

```html
<lily-visible threshold="0.5"
  ><p>This content reports its own viewport visibility via data-visible.</p></lily-visible
>
```

## Attributes

- `once` — presence-based boolean; disconnects the observer after the first intersection (for lazy loading).
- `threshold` — number (0-1), default 0. IntersectionObserver threshold.
- `root-margin` — default "0px". IntersectionObserver root margin.

## References

- `components/visible/index.md` (canonical contract)
- Reuters Graphics Visible component
- IntersectionObserver API
