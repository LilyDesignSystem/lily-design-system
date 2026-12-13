# TelLink

A tel hyperlink for a telephone number. The phone number is displayed as the link's visible text content.

- Element: `<lily-tel-link>`

## Usage

From the Storybook story, `components/tel-link.stories.ts`.

```html
<lily-tel-link phone="+1-555-0100"></lily-tel-link>
```

## Attributes

- `phone` — REQUIRED. The phone number to display and link to (include country code, e.g. "+1-555-0100").
- `label` — optional accessible name override, via aria-label, for additional context beyond the bare phone number.
- `...rest` — spread onto the `<a>`.

## References

- `components/tel-link/index.md` (canonical contract)
- MDN tel: links: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#linking_to_telephone_numbers
