# KbdShortcut

A headless keyboard-shortcut display: an outer `<kbd>` holding one inner `<kbd class="kbd-shortcut-key">` per key, with aria-hidden separators between.

## Props

- `class` — string, optional. CSS class name.
- `keys` — string[], required. Key names in order.
- `separator` — string, default "+". Decorative; aria-hidden.
- `label` — string, optional. Spoken form via aria-label; absent = keys are read.
- `...restProps` — spread onto the root `<kbd>`.
