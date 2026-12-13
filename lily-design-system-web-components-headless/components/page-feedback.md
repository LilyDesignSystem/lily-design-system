# PageFeedback

PageFeedback — a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up.

- Element: `<lily-page-feedback>`

## Usage

From the Storybook story, `components/page-feedback.stories.ts`.

```html
<lily-page-feedback
  label="Page feedback"
  yes-label="Yes"
  no-label="No"
  ><h2>Is this page useful?</h2>
  <p yes-response>Thank you for your feedback.</p>
  <p no-response>Thank you. Tell us what was wrong with this page.</p></lily-page-feedback
>
```

## Attributes

label, yes-label, no-label (required); answer ("yes" or "no") shows that response.

## Children

the question; a child with the `yes-response` attribute and one with `no-response` are the responses. Answering sets the `answer` attribute, dispatches `answer` (detail: "yes" or "no"), hides the question and shows and focuses the matching response. It sends nothing.

## Properties

onAnswer — optional, called with the answer.
