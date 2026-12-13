# FloatButton

A floating action button anchored to a viewport corner.

- Element: `<lily-float-button>`

## Usage

From the Storybook story, `components/float-button.stories.ts`.

```html
<lily-float-button label="Add item">+</lily-float-button>
```

## Attributes

- `label` — REQUIRED. The accessible name, via aria-label.
- `position` — "top-left" | "top-right" | "bottom-left" | "bottom-right", default "bottom-right". Exposed as data-position; drives the inline `position: fixed` corner offset (structural, not visual — see AGENTS/headless.md's inline-style exception for cases where the position genuinely IS the component's job, same reasoning ThemeProvider's `display: contents` uses).
- `type` — "button" | "submit" | "reset", default "button".
- `disabled` — presence-based boolean.

## References

- `components/float-button/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
