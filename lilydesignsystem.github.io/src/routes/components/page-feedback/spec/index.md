# PageFeedback — spec

Added 2026-12-09 at the maintainer's request, from the catalog gap review: GOV.UK's and the NHS website's "Is this page useful?". The rating components ask for a score in a form; this is one press, outside any form.

## Decisions

- **The same shape as `cookie-banner`**: a named `<section>`, two equal buttons, a response per answer that takes focus, so it is read without a live region.
- **A response per answer**, so "no" can hold a short follow-up form while "yes" just says thank you.
- **Sends nothing.** Recording the answer is the service's (`onAnswer`, or the `answer` event).
- **No "Report a problem" link built in**: the consumer puts it in the question or a response.
