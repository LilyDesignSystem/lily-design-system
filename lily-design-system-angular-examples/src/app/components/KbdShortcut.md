# KbdShortcut

a keyboard shortcut made of one or more key caps, for example Ctrl plus K

This is the Angular headless implementation. See `components/kbd-shortcut/index.md`
for the full canonical documentation.

`keys` required, `separator` default `+`, optional `label` (hidden text in a `screen-reader-span`, with the keys `aria-hidden`).

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```html
<lily-kbd-shortcut
  [keys]="['Ctrl', 'Y']"
  label="Control Y"
/>
or
<lily-kbd-shortcut
  [keys]="['Ctrl', 'Shift', 'Z']"
  label="Control Shift Z"
/>
```
