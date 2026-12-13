# NewsletterSignup

An email subscription form composition with idle, submitting, success, and error states. Renders a semantic `<form>` with an aria-label, an email input, a submit button, and conditionally hidden status/alert messages.

## Props

- `class` — string, optional. CSS class name appended to root.
- `label` — string, REQUIRED. aria-label for the form.
- `heading` — string, optional. Visible heading.
- `description` — string, optional. Body text under the heading.
- `emailLabel` — string, REQUIRED. Visible label for the email input.
- `emailPlaceholder` — string, optional. Email input placeholder.
- `submitLabel` — string, REQUIRED. Submit button text.
- `state` — "idle" | "submitting" | "success" | "error", default "idle". Exposed via data-state.
- `successMessage` — string, optional. Message shown when state is "success" via role="status" + aria-live="polite".
- `errorMessage` — string, optional. Message shown when state is "error" via role="alert".
- `onSubmit` — submit handler.
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<NewsletterSignup
  label="Newsletter signup"
  heading="Stay in the loop"
  description="Monthly updates, no spam."
  emailLabel="Email address"
  submitLabel="Subscribe"
  state={state}
  successMessage="Thanks for subscribing!"
  errorMessage="Something went wrong."
  onSubmit={handleSubmit}
/>
```

## Accessibility

- `<form>` has an aria-label
- Success message uses role="status" + aria-live="polite"
- Error message uses role="alert"
- Both status nodes are conditionally hidden when not active

## Internationalization

- All user-facing strings are consumer-supplied
