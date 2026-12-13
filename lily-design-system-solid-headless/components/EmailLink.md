# EmailLink

Displays an email address as a clickable mailto link. When clicked, it opens the user's default email client with the address pre-filled. Used for displaying email addresses in profiles, contact lists, or user cards.

## Props

- `class` — string, optional. CSS class name.
- `email` — string, required. The email address to display and link to.
- `label` — string, default undefined. Optional accessible label override via aria-label.
- `...restProps` — additional HTML attributes spread onto the `<a>` element.

## Usage

```tsx
<EmailLink email="alice@example.com" />
```

```tsx
<EmailLink
  email="support@example.com"
  label="Contact support team"
/>
```

## Keyboard

- None custom — Tab to focus, Enter to activate (native `<a>` link behavior)

## Accessibility

- aria-label optionally overrides the accessible name when email text alone is insufficient
- Native `<a>` element provides built-in link semantics

## Internationalization

- The label prop accepts any string; consumers provide localized text
- Email address display is inherently locale-independent

## References

- MDN mailto links: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#linking_to_an_email_address
