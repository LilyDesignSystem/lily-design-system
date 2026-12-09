# CookieBanner

a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice

- Renders a `<section>` with `cookie-banner-question` (the consumer's question and the two buttons in `cookie-banner-actions`), `cookie-banner-accepted`, `cookie-banner-rejected` and, with `hideLabel`, `cookie-banner-hide`
- Choosing sets `decision`, calls `onDecision`, hides the question and shows and focuses the matching confirmation
- Accept and reject are the same element with the same weight, so rejecting is as easy as accepting
- Stores nothing and sets no cookie: saving the choice and loading scripts are the service's

## Props

- `label`: string (required) -- the region's name, such as "Cookies on Example Service"
- `acceptLabel`: string (required) -- the accept button's text, such as "Accept additional cookies"
- `rejectLabel`: string (required) -- the reject button's text, such as "Reject additional cookies"
- `decision`: `"accepted"` | `"rejected"` | undefined (bindable) -- the choice made in this banner; set it and the banner shows that confirmation
- `onDecision`: callback (optional) -- called with `"accepted"` or `"rejected"` when the person chooses. Web Components and HTML: also a `decision` event. Angular: the `decisionChange` output. Blazor: `DecisionChanged`
- `hideLabel`: string (optional) -- after a choice, a button with this text hides the banner
- `hidden`: boolean (default: false, bindable) -- the banner is hidden
- `children`: slot (required) -- the question: a heading and what the cookies are for
- `accepted`: slot (optional) -- shown, and focused, after accepting. Web Components: a child with the `accepted` attribute. Angular: `[accepted]`. Nunjucks: `acceptedHtml`
- `rejected`: slot (optional) -- shown, and focused, after rejecting. Web Components: a child with the `rejected` attribute. Angular: `[rejected]`. Nunjucks: `rejectedHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<section>`

## Usage

Nunjucks params are described at the top of `macro.njk`. Load `components/cookie-banner/cookie-banner.js` and call `autoInit()`.

```njk
{% from "components/cookie-banner/macro.njk" import cookieBanner %}
{{ cookieBanner({
  label: "Cookies on Example Service",
  acceptLabel: "Accept additional cookies",
  rejectLabel: "Reject additional cookies",
  hideLabel: "Hide cookie message",
  html: "<p>We'd like to use analytics cookies to improve this service.</p>",
  acceptedHtml: "<p>You've accepted additional cookies.</p>",
  rejectedHtml: "<p>You've rejected additional cookies.</p>"
}) }}
```

## Keyboard

- Tab: move to the accept and reject buttons, and to any link in the question
- Enter or Space: choose; focus moves to the confirmation, which is read out
- Tab, then Enter or Space: hide the banner, when `hideLabel` is given
