# KbdShortcut

## Metadata

- Component: kbd-shortcut
- PascalCase: KbdShortcut
- Description: a multi-key keyboard shortcut shown as a row of key caps
- Purpose: Shows a keyboard shortcut such as Ctrl + K, one key at a time.
- Status: beta — implemented and unit-tested in the Svelte canonical; ports to the other frameworks pending (2026-10-05)
- HTML tag: <kbd>
- CSS class: .kbd-shortcut
- Interactive: no

## Key Behaviors

- Outer `<kbd>` + one inner `<kbd>` per key
- Decorative `aria-hidden` separators between keys
- Optional `label` spoken form
- Several shortcuts for one action are separate `kbd-shortcut`s joined by consumer text ("or"), each with its own `label`; never one element naming both (tasks.md P82-T8).

## ARIA

- Separators are `aria-hidden="true"` so they are not read
- `label` -- optional spoken form: hidden text in a `screen-reader-span`, with the keys `aria-hidden`, because a name on `<kbd>` is not reliably read

## Keyboard

- None. KbdShortcut is a passive display element

## Props

- `className`: string (default: `""`) -- CSS class name appended to the base class
- `keys`: string[] (required) -- the key names, in order
- `separator`: string (default: `"+"`) -- decorative separator between keys
- `label`: string (optional) -- spoken form: hidden text, with the keys `aria-hidden`
- `...restProps`: unknown -- additional attributes spread onto the root

## Acceptance Criteria

- [ ] Renders <kbd> with class="kbd-shortcut"
- [ ] One kbd-shortcut-key per key; separators between only
- [ ] Separators are aria-hidden
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .kbd-shortcut in css-style-sheet-template.css
