# Grid

## Metadata

- Component: grid
- PascalCase: Grid
- Description: a CSS grid layout container with configurable columns and gap
- Purpose: Lays children out in columns with a gap, using CSS grid.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <div>
- CSS class: .grid
- Interactive: no

## Key Behaviors

- Inline style sets `display: grid` and `gap: {gap}`
- Numeric `columns` becomes `repeat({columns}, minmax(0, 1fr))`
- String `columns` is used as-is for grid-template-columns
- `minColumnWidth` (CSS length), when set, becomes `repeat(auto-fit, minmax(min({W}, 100%), 1fr))` and wins over `columns` (`columns` defaults to 12, so unset cannot be detected); `data-min-column-width` mirrors it
- `data-columns` attribute mirrors the prop for consumer CSS hooks
- No padding, item placement, or visual treatment is applied
- With `inlineStyle` false, no `style` attribute at all: the layout is exposed as `data-columns`, `data-gap` and
  `data-min-column-width` (when set), and the consumer's stylesheet lays it out (see "Without a style attribute")

## ARIA

- None — purely structural CSS layout (NOT the WAI-ARIA grid widget)

## Keyboard

- None — focusable children manage their own keyboard behavior

## Props

- `columns`: number | string (default: 12) -- column count or grid-template-columns value
- `minColumnWidth`: string (optional CSS length) -- fluid mode; replaces `columns` when set
- `gap`: string (default: "1rem") -- gap CSS value
- `inlineStyle`: boolean (default: true) -- false writes no `style` attribute and exposes the layout as `data-*`
  (`inline-style` in Web Components, `InlineStyle` in Blazor, the `inlineStyle` param in Nunjucks; in HTML and Alpine,
  write the element without `style`)
- `children`: slot -- laid-out content
- `...restProps`: any additional HTML attributes

## Acceptance Criteria

- [ ] Renders <div> element with class="grid"
- [ ] Inline style sets display: grid
- [ ] Inline style sets gap to gap prop
- [ ] Numeric columns produces repeat(N, minmax(0, 1fr))
- [ ] String columns is used verbatim for grid-template-columns
- [ ] minColumnWidth produces repeat(auto-fit, minmax(min(W, 100%), 1fr)) and wins over columns
- [ ] data-columns attribute matches columns prop
- [ ] With inlineStyle false: no style attribute on the server-rendered or client-rendered root, or after a prop change
- [ ] With inlineStyle false: data-columns, data-gap and data-min-column-width (when set) mirror their props
- [ ] By default (inlineStyle true) the output is unchanged: the inline style, and no data-gap
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Without a style attribute

A server-rendered `style` attribute is dropped by a Content Security Policy whose `style-src` has no
`'unsafe-inline'` (see `docs/content-security-policy.md`). Pass `inlineStyle={false}` and the component writes the
class hook and the chosen layout as `data-*` attributes, never a `style` attribute, on the first render and after any
prop change. The values are then names for the consumer's stylesheet, not CSS: `columns="cards"` becomes
`data-columns="cards"`, a layout the stylesheet defines with whatever `minColumnWidth` alone cannot say, such as a
column limit and container-query breakpoints:

```css
:has(> .grid[data-columns="cards"]) {
  container-type: inline-size;
}
.grid[data-columns="cards"] {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
}
@container (min-width: 40rem) {
  .grid[data-columns="cards"] {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@container (min-width: 64rem) {
  .grid[data-columns="cards"] {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
.grid[data-gap="md"] {
  gap: var(--theme-space-md);
}
```

In this mode the component sets no `display`; the stylesheet does. No `!important` is needed: a class and attribute
selector meets no inline style to override. The same rules style a semantic list that carries the hook,
`<ul class="grid" data-columns="cards" role="list">` (the `role` keeps WebKit announcing it as a list after
`list-style: none`). Recipe: `recipes/grid/without-style-attribute.html`.

Columns by container width (tasks.md P96-T12): `recipes/grid/columns-by-container-width.html` goes from one column to
two at 36rem and three at 64rem of the space the grid is given, with a column limit (`data-max-columns`), equal rows
(`data-equal-rows`) and a long Welsh heading that wraps at 320px; tested at those container widths, and beside a
dragged Splitter, in `browser-tests/layout-recipes.browser.ts`.

Status: Svelte (2026-12-17, tested under `style-src 'self'` in Chromium, Firefox and WebKit, at first render and on
resize). React, Vue, Solid, Angular, Blazor (`InlineStyle`) and Nunjucks (the `inlineStyle` param) on 2026-12-17 (tasks.md P96-T28), unit-tested
for no `style` attribute at first render and after a prop change, not yet in a browser under a policy. Web Components takes `inline-style="false"`, which leaves out the `--grid-template-columns` custom
property `min-column-width` sets. HTML and Alpine are markup the consumer writes: their files document the same element
without `style`. Swift and Kotlin need none.

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .grid in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/grid.html
- MDN CSS grid: https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout
