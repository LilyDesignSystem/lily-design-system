# KbdShortcut

a keyboard shortcut rendered as a sequence of key caps

## Implementation Notes

- Outer `<kbd class="kbd-shortcut">`, one inner `<kbd class="kbd-shortcut-key">` per key
- `aria-hidden` separators between keys only

## Props

- `keys`: string[] (required)
- `separator`: string (default `"+"`)
- `label`: string (optional spoken form, `aria-label`)

## Usage

```vue
<KbdShortcut :keys="['Ctrl', 'K']" />
```

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```vue
<KbdShortcut :keys="['Ctrl', 'Y']" label="Control Y" />
or
<KbdShortcut :keys="['Ctrl', 'Shift', 'Z']" label="Control Shift Z" />
```

## Keyboard Interactions

- None beyond native behaviour

Canonical documentation: ../../components (see the component's `components/{slug}/index.md`).
