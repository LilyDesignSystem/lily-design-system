# KbdShortcut

Displays a keyboard shortcut: an outer `<kbd class="kbd-shortcut">` with one inner `<kbd class="kbd-shortcut-key">` per key and `aria-hidden` separators between.

## Props

- `className`: string (optional)
- `keys`: string[] (required)
- `separator`: string (default `"+"`)
- `label`: string (optional) -- spoken form: hidden text in a `screen-reader-span`, with the keys `aria-hidden`; absent means screen readers read the keys
- `...restProps` -- spread onto the root `<kbd>`

## Usage

```tsx
<KbdShortcut
  keys={["Ctrl", "K"]}
  label="Control K"
/>
```

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```tsx
<KbdShortcut keys={["Ctrl", "Y"]} label="Control Y" /> or{" "}
<KbdShortcut keys={["Ctrl", "Shift", "Z"]} label="Control Shift Z" />
```

## Related components

`Kbd`.
