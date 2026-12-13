# PostalCodeView

A headless read-only display of a postal or ZIP code. Companion: postal-code-input. NOTE: its own AGENTS.md metadata says "HTML tag: `<div>`" but its "Key Behaviors" section, the html-headless scaffold, and the canonical svelte-headless source all agree on a real `<span>` (matching every sibling *View component in this batch) — followed here as the real contract, not the stale metadata line.

- Element: `<lily-postal-code-view>`

## Usage

From the Storybook story, `components/postal-code-view.stories.ts`.

```html
<lily-postal-code-view text="SW1A 1AA"></lily-postal-code-view>
```

## Attributes

- `text` — the postal code string to display, as text content. Default "" (NOT "value" — this component's own text prop name, unlike the "value" property most other View/Input components use).
- `...rest` — spread onto the `<span>`.

## References

- `components/postal-code-view/index.md` (canonical contract)
