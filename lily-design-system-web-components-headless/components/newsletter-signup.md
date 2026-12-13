# NewsletterSignup

An email subscription `<form>` with idle/submitting/success/error states. Unlike most components in this catalog, this one has a fixed internal composition (header, labeled email input, submit button, status messages) rather than consumer-supplied light-DOM children — closer in shape to Fieldset's built-in `<legend>` than to Figure's moved children. Submitting is left entirely to the consumer: they listen for the native "submit" event and drive the `state` attribute (e.g. before/ after a fetch call) to update the UI.

- Element: `<lily-newsletter-signup>`

## Usage

From the Storybook story, `components/newsletter-signup.stories.ts`.

```html
<lily-newsletter-signup
  label="Newsletter signup"
  heading="Stay in the loop"
  description="Monthly updates, no spam."
  email-label="Email"
  email-placeholder="you@example.com"
  submit-label="Subscribe"
  success-message="Thanks! Check your inbox to confirm."
  error-message="Something went wrong. Please try again."
></lily-newsletter-signup>
```

## Attributes

- `label` — REQUIRED. aria-label for the form.
- `heading` — optional visible heading.
- `description` — optional body text.
- `email-label` — REQUIRED. Visible label text for the email input.
- `email-placeholder` — optional placeholder for the email input.
- `submit-label` — REQUIRED. Submit button text.
- `state` — "idle" | "submitting" | "success" | "error", default "idle". Reflected as data-state on the `<form>`; reactive to later changes.
- `success-message` — optional; text of the success status message.
- `error-message` — optional; text of the error alert message.
- `...rest` — spread onto the `<form>`.

## References

- `components/newsletter-signup/index.md` (canonical contract)
