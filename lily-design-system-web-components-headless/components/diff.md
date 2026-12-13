# Diff

A side-by-side comparison of two items: a `<div role="group">` wrapping the consumer's two comparison panels. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-diff>`

## Usage

From the Storybook story, `components/diff.stories.ts`.

```html
<lily-diff label="Before and after comparison"
  ><div>Before: the quick fox jumps.</div>
  <div>After: the quick brown fox jumps.</div></lily-diff
>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the comparison, via aria-label.

## References

- `components/diff/index.md` (canonical contract)
- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
