# Details

A disclosure widget built on the native `<details>`/`<summary>` elements for built-in browser accessibility. Two-way bindable on `open`: setting or removing the host's `open` attribute drives the inner `<details>`, and a native user-driven toggle (clicking `<summary>`) reflects back onto the host's `open` attribute in turn.

- Element: `<lily-details>`

## Usage

From the Storybook story, `components/details.stories.ts`.

```html
<lily-details summary="More information"
  ><p>Additional details shown when expanded.</p></lily-details
>
```

## Attributes

- `summary` — REQUIRED. Text displayed in the clickable summary toggle.
- `open` — presence-based boolean; bindable. Absent by default (collapsed).
- `...rest` — spread onto the `<details>`.

## Keyboard

Enter or Space toggles when `<summary>` is focused — native browser behaviour, no custom keydown handling needed.

## References

- `components/details/index.md` (canonical contract)
- MDN details element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/details
- MDN summary element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/summary
- WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/
