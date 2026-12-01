# ErrorSummary

A summary of all validation errors on a form.

## Canonical documentation

See [components/error-summary/index.md](../../../components/error-summary/index.md) for the full component documentation, including ARIA, keyboard interactions, params, and usage guidance.

## Usage

The summary, its title and errors, and the fields its links go to. Each link's `href` is the `id` of a field on the same
page, and each field repeats its error. Render the summary at the top of `<main>` and move focus to it when the page
loads after a failed submit (it has `tabindex="-1"`). `usage.test.js` renders this block as written.

```njk
{% from "components/error-summary/macro.njk" import errorSummary %}

{{ errorSummary({
  title: "There is a problem",
  errors: [
    { text: "Enter your full name", href: "#full-name" },
    { text: "Enter your date of birth, for example 27 3 2007", href: "#date-of-birth" }
  ]
}) }}

<form method="post" novalidate>
  <p>
    <label for="full-name">Full name</label>
    <span id="full-name-error">Enter your full name</span>
    <input id="full-name" name="full-name" autocomplete="name"
      aria-invalid="true" aria-describedby="full-name-error">
  </p>
  <p>
    <label for="date-of-birth">Date of birth</label>
    <span id="date-of-birth-error">Enter your date of birth, for example 27 3 2007</span>
    <input id="date-of-birth" name="date-of-birth" autocomplete="bday"
      aria-invalid="true" aria-describedby="date-of-birth-error">
  </p>
  <button type="submit">Continue</button>
</form>
```

## Files

- `macro.njk` — Nunjucks macro implementation
- `macro.test.js` — vitest render test

---

Lily™ and Lily Design System™ are trademarks.
