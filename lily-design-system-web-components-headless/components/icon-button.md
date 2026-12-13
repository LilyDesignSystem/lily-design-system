# IconButton

A button containing only an icon, where `label` is REQUIRED because the visible content (the icon) conveys nothing to assistive technology.

- Element: `<lily-icon-button>`

## Usage

From the Storybook story, `components/icon-button.stories.ts`.

```html
<lily-icon-button label="Close"><span aria-hidden="true">×</span></lily-icon-button>
```

## Attributes

- `label` — REQUIRED. The entire accessible name, via aria-label.
- `type` — "button" | "submit" | "reset", default "button".
- `disabled` — presence-based boolean.
- `pressed` — "true" | "false"; aria-pressed rendered only when present (toggle-button pattern), matching Button.
- `base-class` — replaces the default "icon-button" base class token outright (not appended — `rootClassName` still appends the host's own `class` attribute after it). A consumer with its own exact class-hook contract (e.g. a picker helper whose spec requires `class="{helper}-button"` with no extra "icon-button" token) sets this instead of layering `class` on top of the default.

## Usage notes

- `<lily-icon-button label="Close">` `<svg aria-hidden="true">`...`</svg>`
- `</lily-icon-button>`

## References

- `components/icon-button/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
