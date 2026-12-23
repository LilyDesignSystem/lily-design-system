# ContentsNav

A navigation landmark for a table of contents: a `<nav>` wrapping a ContentsList of ContentsListItem entries.

- Element: `<lily-contents-nav>`

## Usage

From the Storybook story, `components/contents-nav.stories.ts`.

```html
<lily-contents-nav
  label="On this page"
  spy
  current="location"
  ><ol>
    <li><a href="#guide-intro">Introduction</a></li>
  </ol></lily-contents-nav
>
<h2 id="guide-intro">Introduction</h2>
<p>Choose a section to read.</p>
```

## Attributes

- `label` — REQUIRED. Accessible name for the navigation landmark (e.g. "Contents", "On this page"), via aria-label.
- `spy` — presence-based boolean. Scrollspy: mark the link of the section currently in view.
- `offset` — number (px), default 0. Activation line below the top of the scroller (a fixed header's height).
- `root` — CSS selector of a scrolling element other than the viewport. Default: the viewport.
- `current` — aria-current token for the active link, default "true".
- `...rest` — spread onto the `<nav>`.

**Scrollspy (spy):** the links are the consumer's own `<a href="#id">` elements inside the nav. The active section is the last one whose top has passed the activation line; at the bottom of the scroll range the last section is active; before the first section, the first. The active link gets aria-current and data-active; its ancestor `<li>`s get data-descendant-active. A click makes its link active at once and holds it until the scroll settles. Lily never animates or moves focus. Each change fires a bubbling, composed "lily-active-change" CustomEvent<{ id: string }>; `active` holds the id.

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.

## References

- `components/contents-nav/index.md` (canonical contract)
- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apg/patterns/landmark-regions/
- MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
