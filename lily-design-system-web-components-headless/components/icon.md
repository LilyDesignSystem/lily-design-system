# Icon

A `<span>` wrapper around icon content (a text glyph, SVG, or other markup the consumer supplies as children) with proper accessibility semantics for meaningful vs. decorative icons.

- Element: `<lily-icon>`

## Usage

From the Storybook story, `components/icon.stories.ts`.

```html
<lily-icon label="Close">x</lily-icon>
```

## Attributes

- `label` — optional. Accessible name via aria-label for a meaningful icon; sets role="img".
- `decorative` — presence-based boolean. When present, sets aria-hidden="true" and omits role entirely (icon skipped by AT).
- `...rest` — spread onto the `<span>`.

## References

- `components/icon/index.md` (canonical contract)
- WAI-ARIA img role: https://www.w3.org/TR/wai-aria-1.2/#img
- WAI-ARIA Practices - Images: https://www.w3.org/WAI/tutorials/images/decorative/
