# Tag

A headless tag for displaying labels, categories, keywords, or status indicators. Renders as an inline `<span>` with role="status" and an accessible label, creating an implicit live region so screen readers announce content changes. Commonly used in content management, product listings, article metadata, and filtering interfaces to visually group or classify content.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `children` — JSX.Element, required. The tag's visible content (text, etc.).
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<Tag label="Category">Design</Tag>
```

```tsx
<Tag label="Status">Active</Tag>
```

```tsx
<Tag label="Priority: High">High</Tag>
```

## Keyboard

- None -- tags are informational, not interactive

## Accessibility

- role="status" enables live region announcements for screen readers
- aria-label provides expanded context beyond the visible tag text

## Internationalization

- The label prop externalizes user-facing text for translation
- All visible content is provided through the children prop
- No hardcoded strings in the component

## References

- WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status
