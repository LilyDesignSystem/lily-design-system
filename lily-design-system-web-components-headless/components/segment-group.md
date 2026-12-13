# SegmentGroup

A `<div role="radiogroup">` grouping consumer-supplied SegmentGroupItem segments. Self-is-wrapper — see lib/dom-utils.applySelfClassName — since `<div>` has no native behaviour worth preserving as a separate element; light-DOM children (the segment-group-item buttons) stay exactly where the consumer put them.

Note: the plain-HTML sibling (lily-design-system-html-headless/ components/segment-group.html) ships role="group" in its shipped markup, but the canonical AGENTS.md/index.md contract documents role="radiogroup" explicitly (matching the WAI-ARIA Radio Group pattern its children's role="radio" requires) — that's followed here as the source of truth.

- Element: `<lily-segment-group>`

## Usage

From the Storybook story, `components/segment-group.stories.ts`.

```html
<lily-segment-group label="View"
  ><lily-segment-group-item
    checked
    value="day"
    >Day</lily-segment-group-item
  ><lily-segment-group-item value="week">Week</lily-segment-group-item
  ><lily-segment-group-item value="month">Month</lily-segment-group-item></lily-segment-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `...rest` — already present on the host; nothing further is copied onto it (self-is-wrapper has no separate target element).

## Keyboard

arrow-key navigation between segments and activation are the consumer's responsibility (documented as consumer-implemented in the canonical contract) — this component only supplies the group semantics.

## References

- `components/segment-group/index.md` (canonical contract)
- WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/
