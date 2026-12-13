# CheckListItem

A single item within a CheckList. Renders as an `<li>` containing a checkbox `<input>` and a `<label>` for the item text. Supports checked and disabled states. Designed for use inside a CheckList `<ol>`.

## Props

- `class` — string, optional. CSS class name.
- `checked` — boolean, default false. Whether the checkbox is checked.
- `disabled` — boolean, default false. Whether the checkbox is disabled.
- `children` — JSX.Element, required. The label content for this item.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<CheckListItem>Task one</CheckListItem>
```

```tsx
<CheckListItem checked>Create account</CheckListItem>
```

```tsx
<CheckListItem disabled>Locked step</CheckListItem>
```

## Keyboard

- Space: toggles the checkbox when focused
- Tab: moves focus to the next focusable element

## Accessibility

- Native `<input type="checkbox">` provides built-in accessibility
- `<label>` wraps the checkbox and text for a larger click target
- disabled attribute prevents interaction when set

## Internationalization

- Item text comes through children prop; no hardcoded strings

## References

- MDN checkbox: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/checkbox
