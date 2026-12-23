# ContentsNav

Use `ContentsNav` to give readers a named navigation landmark. Provide the ordered list and its links as children. Use `ContentsList` and `ContentsListItem`, or native `ol` and `li` elements.

## Props

- `label` gives the landmark its accessible name.
- `spy` enables tracking. It starts off.
- `offset` accounts for a fixed header in pixels. It defaults to zero.
- `root` selects a scrolling element. By default the viewport is used.
- `current` sets the active link’s `aria-current` token. It defaults to `"true"`.
- `onActiveChange` receives each new section ID.

## Scrollspy

Set `spy` to mark the table-of-contents link for the section in view. The links are your own `<a href="#id">` elements.

```tsx
<ContentsNav
  label="On this page"
  spy
  offset={64}
  onActiveChange={(id) => console.log(id)}
>
  <ContentsList>
    <ContentsListItem>
      <a href="#introduction">Introduction</a>
    </ContentsListItem>
    <ContentsListItem>
      <a href="#usage">Usage</a>
    </ContentsListItem>
  </ContentsList>
</ContentsNav>
```

The last section to pass the activation line becomes current. At the bottom of the scroll range, the last section wins. The current link receives `aria-current` and `data-active`. Ancestor list items receive `data-descendant-active`. Give the current link a visible cue beyond colour.

## Usage

```tsx
<ContentsNav label="Contents">
  <ol>
    <li>
      <a href="#introduction">Introduction</a>
    </li>
    <li>
      <a href="#usage">Usage</a>
    </li>
  </ol>
</ContentsNav>
```

## Keyboard Interactions

None -- this component is a passive navigation container. Keyboard navigation is handled natively by the anchor links within list items.

## ARIA

- `aria-label={label}` -- provides an accessible name for the `<nav>` landmark, distinguishing it from other navigation regions on the page

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.

## References

- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apg/practices/landmark-regions/
- MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
