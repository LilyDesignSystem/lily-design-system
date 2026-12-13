# ScrollArea

A headless scrollable container that provides keyboard accessibility for overflowing content. Renders a focusable `<div>` region so keyboard users can scroll through long lists, code blocks, chat messages, or data tables using standard scrolling keys without needing a mouse.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the scrollable region via aria-label.
- `children` — JSX.Element, required. Scrollable content to render inside the container.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ScrollArea label="Scrollable content">
  <p>Long content...</p>
</ScrollArea>
```

```tsx
<ScrollArea label="Chat messages">
  {messages.map((msg) => (
    <p>{msg}</p>
  ))}
</ScrollArea>
```

```tsx
<ScrollArea
  label="Source code"
  style="overflow:auto; max-height:300px;"
>
  <pre>
    <code>{source}</code>
  </pre>
</ScrollArea>
```

## Keyboard

- Tab: moves focus to the scroll area container
- Arrow Up/Down: scrolls content vertically (native browser behavior)
- Arrow Left/Right: scrolls content horizontally (native browser behavior)
- Page Up/Down: scrolls by one page (native browser behavior)
- Home/End: scrolls to beginning or end (native browser behavior)

## Accessibility

- role="region" identifies the container as a landmark
- aria-label describes what content is scrollable
- tabindex="0" makes the container keyboard-focusable for scrolling

## Internationalization

- The label prop externalizes the accessible label string

## References

- WAI-ARIA Region Role: https://www.w3.org/TR/wai-aria-1.2/#region
- WCAG 2.1 Reflow: https://www.w3.org/WAI/WCAG21/Understanding/reflow.html
