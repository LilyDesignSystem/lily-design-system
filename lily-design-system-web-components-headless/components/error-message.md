# ErrorMessage

An error message associated with a form field, a `<p role="alert">` (an implicit assertive live region), as Svelte renders it.

- Element: `<lily-error-message>`

## Usage

From the Storybook story, `components/error-message.stories.ts`.

```html
<lily-error-message>Password is required.</lily-error-message>
```

## Attributes

none beyond the base class + rest-props.

- `children` — REQUIRED. Error message text content.

## References

- `components/error-message/index.md` (canonical contract)
- WAI-ARIA Alert Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/alert/
