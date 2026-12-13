# RailLink

One native link in a rail-nav, the same element expanded and compact.

- Element: `<lily-rail-link>`

## Usage

From the Storybook story, `components/rail-link.stories.ts`.

```html
<lily-rail-link
  href="#roadmaps"
  label="Roadmaps"
  initials="Ro"
></lily-rail-link>
```

## Attributes

- href — REQUIRED. Where the link goes.
- label — REQUIRED. The destination's full name.
- `initials` — shown as the icon when the element has no children.
- current — present: this is the current page (aria-current="page").

Children are the icon (decorative). Other attributes, such as target and rel, go to the `<a>`.
