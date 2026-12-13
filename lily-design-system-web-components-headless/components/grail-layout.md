# GrailLayout

A headless outer container for the classic "holy grail" web design structure — a full-width header, a left aside, a main content area, a right aside, and a full-width footer. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer composes GrailLayoutTopHeader, GrailLayoutLeftAside, GrailLayoutCenterMain, GrailLayoutRightAside, and GrailLayoutBottomFooter as light-DOM children (implemented separately) and supplies CSS Grid or Flexbox for positioning; this component contributes no layout styles and no ARIA of its own.

- Element: `<lily-grail-layout>`

## Usage

From the Storybook story, `components/grail-layout.stories.ts`.

```html
<lily-grail-layout
  ><header>Clinical Portal</header>
  <aside>Sections</aside>
  <main>Patient Dashboard</main>
  <aside>Quick links</aside>
  <footer>Footer</footer></lily-grail-layout
>
```

## Attributes

none beyond the base class + rest-props (already present on the host).

## References

- `components/grail-layout/index.md` (canonical contract)
- CSS Grid Layout: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout
- Holy Grail Layout: https://en.wikipedia.org/wiki/Holy_grail_(web_design)
