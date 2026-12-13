# Thinking

A native `<details>` disclosing an assistant's reasoning, closed by default. `<summary class="thinking-summary">` carries the label and `<div class="thinking-content">` holds the consumer's children.

- Element: `<lily-thinking>`

## Usage

From the Storybook story, `components/thinking.stories.ts`.

```html
<lily-thinking label="Thinking"><p>Reasoning steps.</p></lily-thinking>
```

## Attributes

- `label` — REQUIRED. The summary text.
- `open` — presence-based boolean; bindable both ways (attribute and native user interaction stay in sync).
- `streaming` — presence-based boolean; sets data-streaming="true" and aria-busy="true" on the root while content is still being produced.
- `...rest` — spread onto the `<details>`.

Fires a bubbling, composed "lily-change" CustomEvent<{ open: boolean }> on user toggles (same as Collapsible).

## Keyboard

Enter / Space on the native `<summary>`.

## References

- `components/thinking/index.md` (canonical contract)
