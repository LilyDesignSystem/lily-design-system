# ContentsLink

One table of contents link.

- Element: `<lily-contents-link>`

## Usage

From the Storybook story, `components/contents-link.stories.ts`.

```html
<lily-contents-link href="#introduction">Introduction</lily-contents-link>
```

## Attributes

- `href` — REQUIRED. The URL or anchor the link points to.
- `current` — presence-based boolean; sets aria-current="true" when this link corresponds to the currently visible section.
- `...rest` — spread onto the `<a>`.

## References

- `components/contents-link/index.md` (canonical contract)
