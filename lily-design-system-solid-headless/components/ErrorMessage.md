# ErrorMessage

Displays an error message using role="alert" for immediate screen reader announcement. Renders a `<p>` element that acts as an assertive live region, so the error text is announced as soon as it enters the DOM. Used for form validation feedback, system error notifications, and inline error display.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Error message text content.
- `...restProps` — additional HTML attributes spread onto the `<p>` element.

## Usage

```tsx
<ErrorMessage>Error text here</ErrorMessage>
```

```tsx
<ErrorMessage>Password is required</ErrorMessage>
```

```tsx
<Show when={error}>
  <ErrorMessage>{error}</ErrorMessage>
</Show>
```

## Keyboard

- None — passive container for displaying error text

## Accessibility

- role="alert" creates an implicit aria-live="assertive" live region
- Error text is announced immediately to screen readers when it appears

## Internationalization

- All error text comes through consumer-provided children

## References

- WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
