# Skeleton

A headless loading placeholder that indicates content is in the process of loading. Shows the approximate layout of content before it arrives, reducing perceived loading time and preventing layout shift. Hidden from screen readers with aria-hidden="true" and signals loading state with aria-busy="true".

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, optional. Placeholder content such as skeleton line shapes.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Skeleton />
```

```tsx
<Skeleton>
  <div class="skeleton-line"></div>
  <div class="skeleton-line"></div>
</Skeleton>
```

```tsx
<Skeleton style="width:200px; height:20px;" />
```

## Keyboard

- None — this is a passive placeholder hidden from interaction.

## Accessibility

- aria-hidden="true" hides the placeholder entirely from screen readers
- aria-busy="true" signals that this region is in a loading state
- Content will be replaced when loading completes

## Internationalization

- No user-facing text — purely a visual placeholder

## References

- WAI-ARIA aria-busy: https://www.w3.org/WAI/ARIA/apd/states/aria-busy/
- MDN aria-hidden: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-hidden
