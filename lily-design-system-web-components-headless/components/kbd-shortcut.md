# KbdShortcut

A keyboard shortcut: an outer `<kbd class="kbd-shortcut">` holding one `<kbd class="kbd-shortcut-key">` per key, with aria-hidden `<span class="kbd-shortcut-separator">` between them.

- Element: `<lily-kbd-shortcut>`

## Usage

From the Storybook story, `components/kbd-shortcut.stories.ts`.

```html
<lily-kbd-shortcut
  keys='["Ctrl","K"]'
  label="Control K"
></lily-kbd-shortcut>
```

## Attributes

- `keys` — REQUIRED. A JSON array (`keys='["Ctrl","K"]'`) or, failing that, a comma-separated list. Deviation from Svelte's string[] prop: attributes are text; the `keys` property accepts a real string[] and re-renders.
- `separator` — decorative separator, default "+".
- `label` — Spoken form, read instead of the visible keys.
- `...rest` — spread onto the outer `<kbd>`.

## References

- `components/kbd-shortcut/index.md` (canonical contract)
