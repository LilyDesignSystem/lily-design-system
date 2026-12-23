# TreeListItem

Use `expanded` and `onExpandedChange` for branches. Omit them for leaves. The enclosing `TreeList` manages the tab stop. An item with `aria-disabled="true"` skips activation and expansion, and navigation skips that branch.

One item in a tree navigation list.

## Props

- `className`: string (optional) -- CSS class appended to `tree-list-item`
- `label`: string (optional) -- accessible label via `aria-label`
- `children`: ReactNode (required) -- component content
- `...restProps`: unknown -- additional attributes spread onto the `<li>`

## Usage

```tsx
<TreeListItem>...</TreeListItem>
```

## References

- HTML li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
