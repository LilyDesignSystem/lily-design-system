# Button

A headless button for triggering actions, built on the native HTML `<button>` element for inherent accessibility and keyboard support. Supports action buttons, submit/reset buttons, and toggle buttons via the pressed prop. Commonly used for form submissions, dialogs, menus, and toolbar actions.

## Props

- `class` — string, optional. CSS class name.
- `type` — "button" | "submit" | "reset", default "button". HTML button type.
- `disabled` — boolean, default false. Whether the button is disabled.
- `disabledFocusable` — boolean, default false. With `disabled`, the button stays focusable: `aria-disabled="true"` instead of the native `disabled`, and a click, Enter, Space or a form's implicit submission does nothing.
- `pressed` — boolean | undefined, default undefined. Toggle button state; when provided, aria-pressed is rendered.
- `label` — string, optional. Accessible label override via aria-label.
- `onClick` — (event: MouseEvent) => void, optional. Click event handler.
- `children` — JSX.Element, required. The button content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<Button onClick={handleClick}>Click me</Button>
```

```tsx
<Button
  type="submit"
  disabled={isSubmitting}
>
  Submit
</Button>
```

```tsx
<Button
  pressed={isBold}
  onClick={() => setIsBold(!isBold)}
>
  Bold
</Button>
```

```tsx
<Button
  label="Close dialog"
  onClick={handleClose}
>
  X
</Button>
```

## Keyboard

- Tab: Focus the button
- Enter: Activate the button
- Space: Activate the button

## Accessibility

- Implicit button role from `<button>` element
- aria-pressed for toggle button state (only when pressed prop is provided)
- aria-label for screen reader text override
- Native disabled attribute prevents clicks and signals aria-disabled

## Internationalization

- Button text comes through children prop; no hardcoded strings
- Label override comes through label prop

## References

- WAI-ARIA Button Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/button/
