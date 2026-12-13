# ToolBar

A headless toolbar container that provides the ARIA toolbar role and built-in keyboard navigation for action buttons and controls, through the shared attachToolbar (widget-keys): one tab stop that follows focus, arrows that move between enabled controls and wrap, Home and End.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the toolbar via aria-label.
- `children` — JSX.Element, required. ToolBarButton elements.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ToolBar label="Editor tools">...</ToolBar>
```

```tsx
<ToolBar label="Editor tools">
  <ToolBarButton>Bold</ToolBarButton>
  <ToolBarButton>Italic</ToolBarButton>
  <ToolBarButton>Underline</ToolBarButton>
</ToolBar>
```

## Keyboard

- ArrowRight: move focus to next enabled item (wraps to first); ArrowLeft in right-to-left
- ArrowLeft: move focus to previous enabled item (wraps to last); ArrowRight in right-to-left
- ArrowDown / ArrowUp instead, with aria-orientation="vertical"
- A text field, select or textarea in the toolbar keeps its own arrows
- Home: move focus to first item
- End: move focus to last item
- Tab: enter/exit the toolbar

## Accessibility

- role="toolbar" identifies the container as a toolbar widget
- aria-label provides the accessible name for the toolbar

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
