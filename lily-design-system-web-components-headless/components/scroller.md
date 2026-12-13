# Scroller

A scrollytelling container: a sticky background that updates as foreground "step" children scroll past. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

Builds on the same IntersectionObserver-based step-tracking primitive as ScrollerBase, duplicated locally here rather than instantiating a second custom element from within this class — this catalog's established composition convention (see five-star-rating-radio-group.ts) is that a sibling custom element is composed by the CONSUMER writing its tag directly in markup, not by one component class instantiating another's class internally.

- Element: `<lily-scroller>`

## Usage

From the Storybook story, `components/scroller.stories.ts`.

```html
<lily-scroller
  label="Our story"
  offset="0.5"
  ><div slot="background">Background media.</div>
  <div>Step 1</div>
  <div>Step 2</div>
  <div>Step 3</div></lily-scroller
>
```

## Attributes

- `label` — optional. Accessible label for the scroller region, via aria-label.
- `offset` — number (default 0.5). Viewport offset (0-1) where a step triggers.

A light-DOM child marked slot="background" (the BarChart data-table-slot convention) becomes the sticky background, moved into a generated `.scroller-background[aria-live=polite]` div; all remaining children become scrollytelling steps, moved into a generated `.scroller-foreground.scroller-base` div.

Exposes live `index`/`progress` properties and fires bubbling, composed "lily-index-change" / "lily-progress-change" CustomEvents — the imperative-DOM equivalent of the canonical contract's bindable index/progress props.

## References

- `components/scroller/index.md` (canonical contract)
- Reuters Graphics Scroller
