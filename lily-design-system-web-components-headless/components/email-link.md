# EmailLink

A mailto hyperlink for an email address. The email address is displayed as the link's visible text content.

- Element: `<lily-email-link>`

## Usage

From the Storybook story, `components/email-link.stories.ts`.

```html
<lily-email-link email="alice@example.com"></lily-email-link>
```

## Attributes

- `email` — REQUIRED. The email address to display and link to.
- `label` — optional accessible label override, via aria-label.
- `...rest` — spread onto the `<a>`.

## References

- `components/email-link/index.md` (canonical contract)
- MDN mailto: links: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#linking_to_an_email_address
