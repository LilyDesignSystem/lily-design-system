# OverlayContainer

A headless overlay backdrop for modals and sheets. Renders a presentational `<div role="presentation">` that is hidden when `open` is false (via the HTML `hidden` attribute and aria-hidden). The component does not provide any visual styling itself — consumer CSS is responsible for the backdrop fill and positioning. The contained dialog/sheet/menu provides its own role (e.g. role="dialog").

## Props

- `class` — string, optional. CSS class name.
- `open` — boolean, default false. Whether the overlay is visible.
- `label` — string, optional. aria-label.
- `onClick` — (event: MouseEvent) => void, optional. Click handler (typically backdrop-close).
- `children` — JSX.Element, optional. Overlay content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<OverlayContainer
  open={isOpen}
  onClick={handleBackdropClick}
>
  <Dialog label="Settings">…</Dialog>
</OverlayContainer>
```

```tsx
<OverlayContainer
  open={open}
  onClick={() => setOpen(false)}
>
  <div
    role="dialog"
    aria-modal="true"
  >
    …
  </div>
</OverlayContainer>
```

## Keyboard

- None on the overlay itself; the contained dialog handles keys.

## Accessibility

- role="presentation" — the overlay is decorative; the actual dialog has role=dialog
- aria-hidden mirrors the inverse of `open`
- hidden attribute applied when not open

## Internationalization

- Optional label is consumer-supplied

## References

- WAI-ARIA Modal Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
