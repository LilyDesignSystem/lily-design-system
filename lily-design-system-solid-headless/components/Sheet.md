# Sheet

A headless sliding panel overlay that appears from an edge of the viewport, functioning as a modal dialog (a native `<dialog>` opened with showModal()). Conditionally rendered based on the open state, with Escape key to dismiss. Commonly used for navigation menus, settings panels, detail views, or filter interfaces that slide in from the top, right, bottom, or left.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the sheet dialog via aria-label.
- `open` — boolean, default false. Whether the sheet is visible; controlled via open + onChange.
- `side` — "left" | "right" | "top" | "bottom", default "right". Which edge the sheet appears from.
- `children` — JSX.Element, required. Content to render inside the sheet.
- `...restProps` — additional HTML attributes spread onto the `<dialog>`.

## Usage

```tsx
<Sheet
  label="Settings"
  open={open}
  onChange={setOpen}
  side="right"
>
  <p>Sheet content</p>
</Sheet>
```

```tsx
<Sheet
  label="Navigation"
  open={navOpen}
  onChange={setNavOpen}
  side="left"
>
  <nav>
    <a href="/">Home</a>
  </nav>
</Sheet>
```

```tsx
<Sheet
  label="Actions"
  open={actionsOpen}
  onChange={setActionsOpen}
  side="bottom"
>
  <button>Share</button>
  <button>Delete</button>
</Sheet>
```

## Keyboard

- Escape: closes the sheet (keydown or the native cancel event)
- Tab: stays inside while open (showModal())

## Accessibility

- role="dialog" provided natively by the `<dialog>` element
- aria-label provides an accessible name for the dialog
- aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
- focus moves inside on open and returns to the opener on close
- tabindex="-1" allows programmatic focus on the dialog container
- data-side attribute exposes the side for CSS targeting

## Internationalization

- The label prop externalizes the accessible label string

## References

- WAI-ARIA Dialog (Modal) Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
