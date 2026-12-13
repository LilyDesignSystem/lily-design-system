# BeachBall

A decorative animated loading indicator. A plain `<div role="status" aria-live="polite">` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The inner `<span aria-hidden="true">` is only rendered when active; consumers target it for spinning/animation CSS.

- Element: `<lily-beach-ball>`

## Usage

From the Storybook story, `components/beach-ball.stories.ts`.

```html
<lily-beach-ball label="Loading results"></lily-beach-ball>
```

## Attributes

- `label` — REQUIRED. Accessible description of what is loading, via aria-label.
- `active` — "true" | "false", default true (absent = true), matching Dialog's `modal` attribute shape.

## References

- `components/beach-ball/index.md` (canonical contract)
- WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status
