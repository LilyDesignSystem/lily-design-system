# Popover

A headless dialog overlay that displays contextual information or actions near the element that triggered it. It renders a `<div role="dialog">` with popover="auto" (the native Popover API: top layer, Escape and light dismiss, no script) and keeps `open` in step through the element's toggle event. Unlike tooltips, popovers can contain rich interactive content such as forms, buttons, or other controls. Commonly used for contextual menus, information panels, and inline editing.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the popover dialog via aria-label.
- `open` — boolean, default false, controlled. Whether the popover is visible.
- `onChange` — (value: boolean) => void. Called when the browser opens or closes it (Escape, light dismiss, a command="toggle-popover" trigger).
- `id` — string, optional (rest prop). Give one so a trigger can name it with commandfor.
- `children` — JSX.Element, required. The popover content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<Popover
  label="Info"
  open={open}
  onChange={setOpen}
>
  {children}
</Popover>
```

```tsx
<button type="button" command="toggle-popover" commandfor="info">Toggle info</button>
<Popover id="info" label="Additional information" open={open} onChange={setOpen}>
  <p>Here is some contextual information.</p>
</Popover>
```

## Keyboard

- Escape: the browser closes the popover (Popover API) and onChange(false) fires; where the API is missing the consumer closes it
- Tab: not trapped; a popover is non-modal

## Accessibility

- role="dialog" identifies the popover as a dialog overlay
- aria-label provides the accessible name for the dialog
- Always in the DOM so a trigger can name its id; closed it is not displayed (the popover UA style, or `hidden` where the Popover API is missing)

## Internationalization

- The label prop is the only text; all content comes through children
- No hardcoded user-facing strings

## References

- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog/
- WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog
