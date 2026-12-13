# Flair

A `<span>` for a small inline decorative highlight or emphasis (a forum/dashboard "New", "Featured", or role tag). Decorative by default (aria-hidden); becomes meaningful once a `label` is supplied.

- Element: `<lily-flair>`

## Usage

From the Storybook story, `components/flair.stories.ts`.

```html
<lily-flair>New</lily-flair>
```

## Attributes

- `label` — optional. When present, sets aria-label (meaningful flair, announced by assistive technology) and omits aria-hidden. When absent, sets aria-hidden="true" (decorative, skipped by AT).
- `...rest` — spread onto the `<span>`.

## References

- `components/flair/index.md` (canonical contract)
- MDN span element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
