# KbdShortcut

KbdShortcut renders a keyboard shortcut such as Ctrl + K as an outer `<kbd>` holding one inner `<kbd>` per key with a decorative separator between them. Use `kbd` for a single key reference.

**Status:** beta — implemented and unit-tested in the Svelte canonical; ports to the other frameworks pending (2026-10-05)

## Implementation Notes

- Root `<kbd class="kbd-shortcut">` containing, per key, `<kbd class="kbd-shortcut-key">`
- Between keys: `<span class="kbd-shortcut-separator" aria-hidden="true">` containing `separator` (default `+`)
- Optional `label` is the spoken form: hidden text, with the keys `aria-hidden`; absent, screen readers read the keys
- Spreads `restProps` onto the root

## Props

- `className`: string (default: `""`) -- CSS class name appended to the base class
- `keys`: string[] (required) -- the key names, in order
- `separator`: string (default: `"+"`) -- decorative separator between keys
- `label`: string (optional) -- spoken form: hidden text, with the keys `aria-hidden`
- `...restProps`: unknown -- additional attributes spread onto the root

## Usage

```svelte
<KbdShortcut
  keys={["Ctrl", "K"]}
  label="Control K"
/>
<KbdShortcut
  keys={["G", "H"]}
  separator=" then "
/>
```

## Several shortcuts for one action

When an action has more than one shortcut (Redo is Ctrl + Y and also Ctrl + Shift + Z), render one `kbd-shortcut` per
alternative and join them with your own text, such as "or", translated with the rest of the page. Never put both in one
element: its keys or its `label` would read as one long chord. Each alternative keeps its own `label`.

```svelte
<KbdShortcut
  keys={["Ctrl", "Y"]}
  label="Control Y"
/> or
<KbdShortcut
  keys={["Ctrl", "Shift", "Z"]}
  label="Control Shift Z"
/>
```

## Keyboard Interactions

- None. KbdShortcut is a passive display element

## ARIA

- Separators are `aria-hidden="true"` so they are not read
- `label` -- optional spoken form: hidden text in a `screen-reader-span`, with the keys `aria-hidden`, because a name on `<kbd>` is not reliably read

## When to Use

- Use to show a multi-key shortcut in menus, help panels and command palettes.
- Use where the keys, order and separator should be consistent.
- Use in onboarding that teaches shortcuts.

## When Not to Use

- Do not use for a single key -- use `kbd`.
- Do not use for code or commands -- use `code` or `code-block`.
- Do not use to make a shortcut work -- it only displays one.

## Headless

This headless component renders nested `<kbd>` elements. Keycap appearance, spacing and separator styling are consumer CSS; no key icons are bundled.

## Styles

The consumer provides all CSS styling via `.kbd-shortcut`, `.kbd-shortcut-key` and `.kbd-shortcut-separator`.

## Testing

- Verify the root is a `<kbd>` with class `kbd-shortcut`
- Verify one inner `kbd-shortcut-key` per key, in order
- Verify separators only between keys, default `+`, configurable, `aria-hidden`
- Verify `label` renders as hidden text and the keys are `aria-hidden`
- Verify pass-through attributes

## Advice

- **Designers**: Style platform-appropriate key names; show Cmd on macOS and Ctrl elsewhere.
- **Developers**: Detect the platform in your app and pass the right `keys`; this component does no detection or localisation.

## Related components

- `kbd` — a single key
- `code` — inline code
- `menu` — menus that often show shortcuts

## Known limitations

None known.

## References

- MDN kbd element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/kbd

---

Lily™ and Lily Design System™ are trademarks.
