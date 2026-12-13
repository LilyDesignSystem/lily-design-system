# CookieBanner

A labelled region that asks for consent to non-essential cookies, with accept and reject as equal buttons, then confirms the choice.

- HTML tag: `<section>`
- CSS class: `cookie-banner`

## Markup

The markup to copy, as the package ships it.

```html
<section
  class="cookie-banner"
  aria-label="Cookies on Example Service"
  x-data="lilyCookieBanner()"
  :data-decision="decision"
>
  <div class="cookie-banner-question">
    <p>We'd like to use analytics cookies to improve this service.</p>
    <div class="cookie-banner-actions">
      <button
        type="button"
        class="cookie-banner-accept"
      >
        Accept additional cookies
      </button>
      <button
        type="button"
        class="cookie-banner-reject"
      >
        Reject additional cookies
      </button>
    </div>
  </div>
  <div
    class="cookie-banner-accepted"
    tabindex="-1"
    hidden
  >
    <p>You've accepted additional cookies.</p>
  </div>
  <div
    class="cookie-banner-rejected"
    tabindex="-1"
    hidden
  >
    <p>You've rejected additional cookies.</p>
  </div>
  <button
    type="button"
    class="cookie-banner-hide"
    hidden
  >
    Hide cookie message
  </button>
</section>
```

## Keyboard

Tab to accept, reject and any link; Enter or Space chooses, and focus moves to the confirmation; then Tab to hide

## Accessibility

a section named by aria-label (a region); two native buttons of equal weight; the confirmation takes focus (tabindex="-1")

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
