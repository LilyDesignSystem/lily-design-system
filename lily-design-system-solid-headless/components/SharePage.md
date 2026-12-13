# SharePage

A group of controls for sharing the current page. Renders a `<div role="group">` with the `share-page` hook, named by `label`.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The sharing links or buttons.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<SharePage label="…">…</SharePage>
```

```tsx
<SharePage label="Share this page">
  <a href="…">Email</a>
</SharePage>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label`
- role="group" on the root, so the label is valid

## Internationalization

- No hardcoded user-facing strings

## References

- WAI-ARIA group role: https://www.w3.org/TR/wai-aria-1.2/#group
