# Editable

An inline-editable text element that toggles between a read-only display and an edit field. The canonical contract's own "HTML tag: `<div>`" is honoured as the wrapper (this catalog's autonomous custom elements always introduce one host node — see lib/dom-utils.ts); inside it, a native display `<button type="button" class="editable-button">` and an edit `<input type="text" class="editable-input">` are both built once and toggled via the `hidden` content attribute (only one is ever visible), matching this catalog's InlineEditForm/Drawer precedent for "hidden is equivalent to conditional mount."

- Element: `<lily-editable>`

## Usage

From the Storybook story, `components/editable.stories.ts`.

```html
<lily-editable
  label="Name"
  value="Ada Lovelace"
></lily-editable>
```

## Attributes

- `label` — REQUIRED. Accessible name in both display and edit modes, via aria-label.
- `value` — bindable current text value; also a live `value` property.
- `editing` — presence-based boolean; bindable edit-mode state.
- `disabled` — presence-based boolean; disables activating edit mode.

## Keyboard (display mode)

Enter / Space activates edit mode (the button's own keys). Focus moves to the field on edit, and back to the button on confirm or cancel.

## Keyboard (edit mode)

Enter confirms (copies the draft to `value`); Escape cancels (reverts the draft, discarding the edit).

Fires a bubbling, composed "lily-change" CustomEvent<{ value: string }> when an edit is confirmed.

## References

- `components/editable/index.md` (canonical contract)
- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
