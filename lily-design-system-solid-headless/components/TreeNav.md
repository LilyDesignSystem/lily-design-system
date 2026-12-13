# TreeNav

A headless navigation landmark for hierarchical / tree-style navigation. Renders a `<nav>` element with an accessible label. Wrap a TreeList inside for the actual ARIA tree role and keyboard navigation.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the navigation landmark.
- `children` — JSX.Element, required. Typically a TreeList.
- `...restProps` — additional HTML attributes spread onto the `<nav>`.

## Usage

```tsx
<TreeNav label="Site map">
  <TreeList label="Pages">
    <TreeListItem>...</TreeListItem>
  </TreeList>
</TreeNav>
```

```tsx
<TreeNav label="Documentation">
  <TreeList label="Topics">
    <li
      role="treeitem"
      tabindex={0}
    >
      Getting started
    </li>
    <li
      role="treeitem"
      tabindex={-1}
    >
      Components
    </li>
  </TreeList>
</TreeNav>
```

## Keyboard

- Tab: Focus moves into and out of the navigation
- Tree-item navigation is provided by the inner TreeList

## Accessibility

- `<nav>` with aria-label creates a navigation landmark
- Tree semantics live on the inner TreeList (role="tree" + role="treeitem")

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- WAI-ARIA Navigation role: https://www.w3.org/TR/wai-aria-1.2/#navigation
- HTML nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
