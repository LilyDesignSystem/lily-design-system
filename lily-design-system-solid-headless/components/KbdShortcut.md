# KbdShortcut

A headless keyboard-shortcut display: an outer `<kbd>` holding one inner `<kbd class="kbd-shortcut-key">` per key, with aria-hidden separators between.

## Props

- `class` — string, optional. CSS class name.
- `keys` — string[], required. Key names in order.
- `separator` — string, default "+". Decorative; aria-hidden.
- `label` — string, optional. Spoken form: hidden text in a `screen-reader-span`, with the keys aria-hidden; absent = keys are read.
- `...restProps` — spread onto the root `<kbd>`.

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```tsx
<KbdShortcut keys={["Ctrl", "Y"]} label="Control Y" /> or{" "}
<KbdShortcut keys={["Ctrl", "Shift", "Z"]} label="Control Shift Z" />
```
