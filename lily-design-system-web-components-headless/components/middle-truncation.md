# MiddleTruncation

A string shortened in the middle to fit the width its container gives it ("report-fi…q3.pdf"), keeping the start and the end. The width is measured in the browser (canvas text metrics in the element's own font) and re-measured when the container resizes; until then the full text is shown.

The full text always stays in the accessibility tree: the shortened string is aria-hidden and the whole text sits in a sibling the consumer visually hides. Screen readers, find-in-page and copy get the real text.

- Element: `<lily-middle-truncation>`

## Usage

From the Storybook story, `components/middle-truncation.stories.ts`.

```html
<lily-middle-truncation
  text="quarterly-report-final-version-3.pdf"
  ellipsis="…"
  strategy="min-end"
  end="6"
></lily-middle-truncation>
```

## Attributes

- `text` — REQUIRED. The full text.
- `ellipsis` — REQUIRED. The cut marker. No default: the headless layer ships no text.
- `strategy` — "even" (default) | "fixed-end" | "min-end".
- `end` — characters kept at the end for "fixed-end" and "min-end".
- Other attributes (id, data-_, aria-_) are passed through to the inner `<span>`; the host's class follows the base class.

Markup (light DOM, inside the host): `<span class="middle-truncation" data-strategy data-truncated?>` `<span class="middle-truncation-visual" aria-hidden="true">`…`</span>` `<span class="middle-truncation-full">`…`</span>` `</span>`

## Keyboard

none.

## References

- `components/middle-truncation/index.md` (canonical contract)
