# KbdShortcut

A keyboard shortcut made of several keys, such as Ctrl + K.

- HTML tag: `<kbd>` containing one `<kbd class="kbd-shortcut-key">` per key
- CSS class: `kbd-shortcut (root), kbd-shortcut-key, kbd-shortcut-separator`

## Usage

```html
<kbd class="kbd-shortcut"
  ><span class="screen-reader-span">Control K&nbsp;</span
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

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```html
<kbd class="kbd-shortcut"
  ><span class="screen-reader-span">Control Y&nbsp;</span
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
    >Y</kbd
  ></kbd
>
or
<kbd class="kbd-shortcut"
  ><span class="screen-reader-span">Control Shift Z&nbsp;</span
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
    >Shift</kbd
  ><span
    class="kbd-shortcut-separator"
    aria-hidden="true"
    >+</span
  ><kbd
    class="kbd-shortcut-key"
    aria-hidden="true"
    >Z</kbd
  ></kbd
>
```

## Markup

The markup to copy, as the package ships it.

```html
<kbd class="kbd-shortcut"
  ><span class="screen-reader-span">Control K&nbsp;</span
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

separators are aria-hidden so they are not read; an optional spoken form is hidden text in a screen-reader-span, with the keys aria-hidden, because a name on `<kbd>` is not reliably read; otherwise screen readers read the keys. The separator default is "+" and is decorative.
