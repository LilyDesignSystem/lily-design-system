# Emoji

A single emoji character with an accessible name, so screen readers announce a meaningful description instead of the raw Unicode character. Renders a `<span role="img">`.

- Element: `<lily-emoji>`

## Usage

From the Storybook story, `components/emoji.stories.ts`.

```html
<lily-emoji
  emoji="👍"
  label="Thumbs up"
></lily-emoji>
```

## Attributes

- `emoji` — REQUIRED. The emoji character(s) to display.
- `label` — REQUIRED. Accessible name describing the emoji, via aria-label.
- `...rest` — spread onto the `<span>`.

## References

- `components/emoji/index.md` (canonical contract)
- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
