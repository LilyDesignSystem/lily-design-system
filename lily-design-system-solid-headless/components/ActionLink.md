# ActionLink

A headless action link that renders a semantic `<a>` element for prominent navigation actions. Inspired by the NHS England action link pattern. Use when you want to draw attention to a key navigational step, such as "Continue to next step", "Find a service near you", or "Start application", distinguishing these from standard inline text links.

## Props

- `class` — string, optional. CSS class name.
- `href` — string, required. The URL the link points to.
- `label` — string, optional. Accessible label override via aria-label for when visible link text is insufficient for screen readers.
- `children` — JSX.Element, required. The link content (text or mixed content).
- `...restProps` — additional HTML anchor attributes spread onto `<a>`.

## Usage

```tsx
<ActionLink href="/path">Link text</ActionLink>
```

```tsx
<ActionLink href="/next-step">Continue to next step</ActionLink>
```

```tsx
<ActionLink
  href="/find"
  label="Find a GP surgery near you"
>
  Find a GP
</ActionLink>
```

```tsx
<ActionLink
  href="/apply"
  data-track="apply-cta"
>
  Start your application
</ActionLink>
```

## Keyboard

- Tab: Focus the link (native browser behavior)
- Enter: Activate the link (native browser behavior)

## Accessibility

- Implicit link role from the `<a>` element
- aria-label provides screen reader override when link text is insufficient
- Ensure link text clearly describes the destination or action

## Internationalization

- All text content comes through children prop and label prop
- No hardcoded strings

## References

- NHS England action link pattern
- WAI-ARIA link role: https://www.w3.org/TR/wai-aria-1.2/#link
