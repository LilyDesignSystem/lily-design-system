# KbdShortcut

A keyboard shortcut made of one or more key caps, for example Ctrl plus K.

- HTML tag: `<kbd containing one kbd class="kbd-shortcut-key" per key>`
- CSS class: `kbd-shortcut`

## Markup

The markup to copy, as the package ships it.

```html
<kbd class="kbd-shortcut"
  ><span class="screen-reader-span">Control K </span
  ><kbd
    class="kbd-shortcut-key"
    aria-hidden="true"
    >Ctrl</kbd
  ><span
    class="kbd-shortcut-separator"
    aria-hidden="true"
    >+</span
  ><kbd
    class="kbd-shortcut-key"
    aria-hidden="true"
    >K</kbd
  ></kbd
>
```

## Keyboard

None (passive element)

## Accessibility

separators are aria-hidden so they are not read; an optional aria-label on the

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
