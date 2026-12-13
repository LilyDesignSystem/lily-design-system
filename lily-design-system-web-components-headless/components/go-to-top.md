# GoToTop

A link that returns users to the top of a long page. The href is configurable so consumers can target any element with an id; the visible text plus the destination provide the accessible name. Consumers may override the accessible name with a plain aria-label attribute (passed through as a rest attribute) when the visible text is decorative.

- Element: `<lily-go-to-top>`

## Usage

From the Storybook story, `components/go-to-top.stories.ts`.

```html
<lily-go-to-top label="Back to top"></lily-go-to-top>
```

## Attributes

- `href` — anchor target on the current page (default "#top").
- `label` — REQUIRED. Visible link text.
- `...rest` — spread onto the `<a>`.

## References

- `components/go-to-top/index.md` (canonical contract)
- MDN anchor element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a
