# CookieBanner

CookieBanner — a labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons. A choice sets the `decision` attribute, dispatches `decision` (detail: "accepted" or "rejected"), hides the question and shows and focuses the matching confirmation. It stores nothing and sets no cookie.

- Element: `<lily-cookie-banner>`

## Usage

From the Storybook story, `components/cookie-banner.stories.ts`.

```html
<lily-cookie-banner
  label="Cookies on Example Service"
  accept-label="Accept additional cookies"
  reject-label="Reject additional cookies"
  hide-label="Hide cookie message"
  ><p>We'd like to use analytics cookies to improve this service.</p>
  <p accepted>You've accepted additional cookies.</p>
  <p rejected>You've rejected additional cookies.</p></lily-cookie-banner
>
```

## Attributes

- `label`, `accept-label`, `reject-label` — required.
- decision — "accepted" or "rejected"; set it and the banner shows that confirmation.
- `hide-label` — optional. After a choice, a button with this text hides the banner.

## Children

the question; a child with the `accepted` attribute and one with `rejected` are the confirmations.

## Properties

onDecision — optional, called with the choice.
