# PageFeedback

A.

- HTML tag: `<section>`
- CSS class: `page-feedback`

## Markup

The markup to copy, as the package ships it.

```html
<section
  class="page-feedback"
  aria-label="Page feedback"
  x-data="lilyPageFeedback()"
  :data-answer="answer"
>
  <div class="page-feedback-question">
    <h2>Is this page useful?</h2>
    <div class="page-feedback-actions">
      <button
        type="button"
        class="page-feedback-yes"
      >
        Yes
      </button>
      <button
        type="button"
        class="page-feedback-no"
      >
        No
      </button>
    </div>
  </div>
  <div
    class="page-feedback-yes-response"
    tabindex="-1"
    hidden
  >
    <p>Thank you for your feedback.</p>
  </div>
  <div
    class="page-feedback-no-response"
    tabindex="-1"
    hidden
  >
    <p>Thank you. You can <a href="#report">tell us what was wrong with this page</a>.</p>
  </div>
</section>
```

## Keyboard

Tab to yes and no; Enter or Space answers, and focus moves to the response

## Accessibility

a section named by aria-label (a region); two native buttons; the response takes focus (tabindex="-1")

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
