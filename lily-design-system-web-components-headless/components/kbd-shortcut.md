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

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```html
<lily-kbd-shortcut
  keys='["Ctrl","Y"]'
  label="Control Y"
></lily-kbd-shortcut>
or
<lily-kbd-shortcut
  keys='["Ctrl","Shift","Z"]'
  label="Control Shift Z"
></lily-kbd-shortcut>
```

## Attributes

- `keys` — REQUIRED. A JSON array (`keys='["Ctrl","K"]'`) or, failing that, a comma-separated list. Deviation from Svelte's string[] prop: attributes are text; the `keys` property accepts a real string[] and re-renders.
- `separator` — decorative separator, default "+".
- `label` — Spoken form, read instead of the visible keys.
- `...rest` — spread onto the outer `<kbd>`.

## References

- `components/kbd-shortcut/index.md` (canonical contract)
