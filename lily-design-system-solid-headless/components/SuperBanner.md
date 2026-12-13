# SuperBanner

A high-priority page-level banner that interrupts the user with a system-wide message: outage, security alert, regulatory notice. Renders a `<div role="alert" aria-live="assertive">` so assistive tech announces it immediately when it appears.

Optional dismissable mode renders a close `<button>` that calls onDismiss when activated; the consumer is responsible for removing the banner from the DOM (the component does not manage its own visibility).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label override (aria-label).
- `dismissable` — boolean, default false. Show a dismiss button.
- `onDismiss` — callback, optional. Called when the dismiss button is clicked.
- `dismissLabel` — string, optional, no default. Accessible label for the dismiss button.
- `children` — JSX.Element, required. Banner content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- role="alert" + aria-live="assertive" announces the banner immediately
- aria-label optional; the visible text usually serves as the name

## References

- WAI-ARIA alert role: https://www.w3.org/TR/wai-aria-1.2/#alert
