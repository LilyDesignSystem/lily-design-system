# Blockquote

A native `<blockquote>` with an optional attribution footer.

- Element: `<lily-blockquote>`

## Usage

From the Storybook story, `components/blockquote.stories.ts`.

```html
<lily-blockquote citation-text="Ada Lovelace"
  >The Analytical Engine has no pretensions whatever to originate anything.</lily-blockquote
>
```

## Attributes

- `cite` — optional; maps to the native `cite` attribute (source URL).
- `citation-text` — optional; rendered in `<footer class="blockquote-citation">`.
- `label` — optional aria-label override.

## References

- `components/blockquote/index.md` (canonical contract)
