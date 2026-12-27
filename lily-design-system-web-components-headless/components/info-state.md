# InfoState

A `<section role="status">` composition for empty, error, info, or success state messages: an optional illustration, a required `<h2>` title, an optional `<p>` description, and consumer content (typically an action area) appended after. A light-DOM child flagged `data-slot="illustration"` is moved above the title, inside `<div class="info-state-illustration">`, instead of after the description; children flagged `data-slot="action"` are wrapped in `<div class="info-state-action">` — the closest headless equivalent to the framework ports' separate illustration/action slot props, since this catalog has no shadow root and therefore no native `<slot>` to name them with.

- Element: `<lily-info-state>`

## Usage

From the Storybook story, `components/info-state.stories.ts`.

```html
<lily-info-state
  title="No results"
  description="Try adjusting your filters."
  level="empty"
  ><button>Reset filters</button></lily-info-state
>
```

## Attributes

- `title` — REQUIRED. Heading text, rendered in `<h2 class="info-state-title">`.
- `description` — optional; rendered in `<p class="info-state-description">`.
- `level` — "info" | "empty" | "error" | "success", default "info". Exposed as data-level for consumer styling.
- `label` — optional; aria-label override, defaults to title.

## References

- `components/info-state/index.md` (canonical contract)
- WAI-ARIA status role: https://www.w3.org/TR/wai-aria-1.2/#status
