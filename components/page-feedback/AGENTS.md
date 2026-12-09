# PageFeedback

## Metadata

- Component: page-feedback
- PascalCase: PageFeedback
- Description: a short question asking whether the page was useful, with yes and no buttons, then a thank-you or a follow-up
- Purpose: Asks a reader whether the page was useful, with one press for yes or no, and thanks them or asks what was wrong.
- Status: experimental — added 2026-12-09; not yet exercised with a screen reader
- HTML tag: <section>
- CSS class: .page-feedback
- Interactive: yes

## Key Behaviors

- Renders a `<section>` with `page-feedback-question` (the consumer's question and the `page-feedback-yes` and `page-feedback-no` buttons in `page-feedback-actions`), `page-feedback-yes-response` and `page-feedback-no-response`
- Answering sets `answer`, calls `onAnswer`, hides the question and shows and focuses the matching response
- Sends nothing: recording the answer, and any follow-up form, are the service's

## ARIA

- A `<section>` named by `label`, a region landmark near the end of the page
- Two native buttons; their text, read after the question, makes the answer clear
- After an answer the question is hidden and the response takes focus (`tabindex="-1"`), so it is read without a live region
- `data-answer` on the root for CSS

## Keyboard

- Tab: move to the yes and no buttons
- Enter or Space: answer; focus moves to the response, which is read out
- Tab: on into the response, such as a follow-up form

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

## Acceptance Criteria

- [ ] Renders a `<section>` with class="page-feedback", named by `label`
- [ ] Yes and no are native buttons; an answer shows and focuses its response
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- Not yet checked with a screen reader.
- One question, two answers. A star or face rating is `five-star-rating-radio-group` or `five-face-rating-radio-group`; a survey is the service's own form.
- The answer is not stored, so it is asked again on the next visit; a service that wants otherwise sets `answer` from its own record.

### Disabled controls

The yes and no buttons are never disabled. Do not set `disabled` or `aria-disabled` on them.

## References

- Documentation: index.md
- CSS class: .page-feedback in css-style-sheet-template.css
- GOV.UK, "Is this page useful?" (the feedback component on GOV.UK pages)
- NHS website, "Is this page useful?"
