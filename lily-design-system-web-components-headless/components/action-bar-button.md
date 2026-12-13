# ActionBarButton

One action button inside an ActionBar. A native `<button>` for inherent keyboard and accessibility support.

- Element: `<lily-action-bar-button>`

## Usage

From the Storybook story, `components/action-bar-button.stories.ts`.

```html
<lily-action-bar-button label="Delete">Delete</lily-action-bar-button>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `type` — "button" | "submit" | "reset", default "button".
- `disabled` — presence-based boolean.
- `...rest` — spread onto the `<button>`.

## Keyboard

Tab to focus, Enter or Space to activate — native `<button>` behaviour.

## References

- `components/action-bar-button/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
