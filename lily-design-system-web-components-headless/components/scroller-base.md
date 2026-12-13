# ScrollerBase

A low-level scroll-position tracking primitive for scrollytelling. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Direct children are treated as steps: an IntersectionObserver reports the active step index, and a passive scroll listener computes overall progress — both are component-owned scroll listeners, explicitly permitted by this catalog's headless.md ("Components handle: ... IntersectionObserver / scroll listeners that belong to the component").

- Element: `<lily-scroller-base>`

## Usage

From the Storybook story, `components/scroller-base.stories.ts`.

```html
<lily-scroller-base
  label="Story steps"
  offset="0.5"
  ><div>Step 1</div>
  <div>Step 2</div>
  <div>Step 3</div></lily-scroller-base
>
```

## Attributes

- `label` — optional. Accessible label, via aria-label.
- `offset` — number (default 0.5). Viewport offset (0-1) where a step triggers (0 = top, 0.5 = center, 1 = bottom).

Exposes live `index`/`progress` properties, and reflects them as data-index/data-progress for consumer CSS/JS (headless.md: data-* for consumer-observable state). Fires bubbling, composed "lily-index-change" / "lily-progress-change" CustomEvents as the imperative-DOM equivalent of the canonical contract's bindable index/progress props — the callback-prop pattern this catalog has no framework reactivity to express directly.

## References

- `components/scroller-base/index.md` (canonical contract)
- Reuters Graphics ScrollerBase
- IntersectionObserver API
