# ContentsNav

A headless navigation landmark for a table of contents. Renders a semantic `<nav>` element with an accessible label. Designed to wrap a ContentsList and ContentsListItem children. Commonly used at the top of documentation pages, articles, or forms with multiple sections.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the navigation landmark (e.g., "Contents").
- `children` — JSX.Element, required. Typically a ContentsList component.
- `spy` — boolean, default false. Scrollspy: mark the link of the section currently in view.
- `offset` — number, default 0. Activation line, px below the top of root (a fixed header's height).
- `root` — HTMLElement | null, default null (the viewport). A scrolling element other than the viewport.
- `current` — string, default "true". The aria-current token set on the active link.
- `onActiveChange` — (id: string) => void, optional. Called once per change, with the section id.
- `...restProps` — additional HTML attributes spread onto the `<nav>`.

## Usage

```tsx
<ContentsNav label="Contents">
  <ContentsList>
    <ContentsListItem>
      <a href="#section">Section</a>
    </ContentsListItem>
  </ContentsList>
</ContentsNav>
```

```tsx
<ContentsNav label="On this page">
  <ContentsList>
    <ContentsListItem>
      <a href="#introduction">Introduction</a>
    </ContentsListItem>
    <ContentsListItem>
      <a href="#usage">Usage</a>
    </ContentsListItem>
    <ContentsListItem>
      <a href="#examples">Examples</a>
    </ContentsListItem>
  </ContentsList>
</ContentsNav>
```

Scrollspy (spy): the links are the consumer's own `<a href="#id">` elements inside the nav. The active section is the last one whose top has passed the activation line; at the bottom of the scroll range the last section is active; before the first section, the first. The active link gets `aria-current={current}` and data-active; its ancestor `<li>`s get data-descendant-active. A click makes its link active at once and holds it until the scroll settles. Lily never animates or moves focus.

## Keyboard

- None — passive navigation container; keyboard navigation handled by anchor links within items

## Accessibility

- aria-label on `<nav>` provides an accessible name, distinguishing it from other nav regions

## Internationalization

- The label prop provides the accessible name; no hardcoded strings
- All link text is provided by consumers through children

## Tracking changes

A click on a section link marks it while scrolling settles. Modified clicks, downloads and links that open a new window leave the current section unchanged. Changing the link destination releases the mark. Stopping tracking restores the original link attributes.

## References

- WAI-ARIA Navigation Landmark: https://www.w3.org/WAI/ARIA/apd/practices/landmark-regions/
- MDN nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
