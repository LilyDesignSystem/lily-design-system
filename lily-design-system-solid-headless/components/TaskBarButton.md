# TaskBarButton

A single button item within a TaskBar. Renders as a native `<button>` element with type="button" for proper keyboard and screen reader support. The component avoids unintended form submissions and supports the disabled attribute for disabling interaction. Content is provided through the children prop.

## Props

- `class` — string, optional. CSS class name.
- `disabled` — boolean, default false. Whether the button is disabled.
- `children` — JSX.Element, required. Button content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<TaskBarButton>New Task</TaskBarButton>
```

```tsx
<TaskBarButton disabled>Delete</TaskBarButton>
```

## Keyboard

- Tab: focus the button
- Enter/Space: activate the button (native behavior)
- Button is skipped in tab order when disabled

## Accessibility

- Implicit button role from the `<button>` element
- disabled attribute communicates disabled state to assistive technology

## Internationalization

- All text is provided through the children prop
- No hardcoded user-facing strings

## References

- WAI-ARIA Toolbar Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/toolbar/
