# PageFeedback

a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up

- Renders a `<section>` with `page-feedback-question` (the consumer's question and the `page-feedback-yes` and `page-feedback-no` buttons in `page-feedback-actions`), `page-feedback-yes-response` and `page-feedback-no-response`
- Answering sets `answer`, calls `onAnswer`, hides the question and shows and focuses the matching response
- Sends nothing: recording the answer, and any follow-up form, are the service's

## Props

- `label`: string (required) -- the region's name, such as "Page feedback"
- `yesLabel`: string (required) -- the yes button's text, such as "Yes"
- `noLabel`: string (required) -- the no button's text, such as "No"
- `answer`: `"yes"` | `"no"` | undefined (bindable) -- the answer given; set it and the matching response is shown
- `onAnswer`: callback (optional) -- called with `"yes"` or `"no"`. Web Components, HTML, Nunjucks and Alpine: an `answer` event. Angular: the `answerChange` output. Blazor: `AnswerChanged`
- `children`: slot (required) -- the question, such as "Is this page useful?"
- `yesResponse`: slot (optional) -- shown, and focused, after "yes": a thank-you. Web Components: a child with the `yes-response` attribute. Angular: `[yesResponse]`. Nunjucks: `yesResponseHtml`
- `noResponse`: slot (optional) -- shown, and focused, after "no": a thank-you and, if wanted, a short form asking what was wrong. Web Components: a child with `no-response`. Angular: `[noResponse]`. Nunjucks: `noResponseHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<section>`

## Usage

```tsx
import PageFeedback, { type PageFeedbackAnswer } from "./PageFeedback";

export function Feedback({ record }: { record: (answer: PageFeedbackAnswer) => void }) {
  return (
    <PageFeedback
      label="Page feedback"
      yesLabel="Yes"
      noLabel="No"
      onAnswer={record}
      yesResponse={<p>Thank you for your feedback.</p>}
      noResponse={
        <p>
          Thank you. <a href="/feedback">Tell us what was wrong with this page</a>.
        </p>
      }
    >
      <h2>Is this page useful?</h2>
    </PageFeedback>
  );
}
```

## Keyboard

- Tab: move to the yes and no buttons
- Enter or Space: answer; focus moves to the response, which is read out
- Tab: on into the response, such as a follow-up form
