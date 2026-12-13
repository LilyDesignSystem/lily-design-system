# MiddleTruncation

A string shortened in the middle to fit the width its container gives it ("report-fi…q3.pdf"), keeping the start and the end. The width is measured in the browser (canvas text metrics in the element's own font) and re-measured when the container resizes; until then, and on the server, the full text is shown.

The full text always stays in the accessibility tree: the shortened string is aria-hidden and the whole text sits in a sibling the consumer visually hides. Screen readers, find-in-page and copy get the real text.

## Props

- `class` — string, optional. Consumer class appended after the base class.
- `text` — string, required. The full text.
- `ellipsis` — string, required. The cut marker. No default: the headless layer ships no text.
- `strategy` — "even" | "fixed-end" | "min-end", default "even".
- `end` — number, optional. Characters kept at the end for "fixed-end" and "min-end".
- `...restProps` — additional HTML attributes spread onto the root `<span>`.

## Markup

- `<span class="middle-truncation" data-strategy data-truncated?>` `<span class="middle-truncation-visual" aria-hidden="true">`…`</span>` `<span class="middle-truncation-full">`…`</span>` `</span>`

## Keyboard

- none.
