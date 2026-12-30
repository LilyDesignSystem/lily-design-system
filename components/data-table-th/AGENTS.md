# DataTableTH

## Metadata

- Component: data-table-th
- PascalCase: DataTableTH
- Description: a data table interactive grid header cell for displaying and sorting tabular data <th>
- Purpose: Names a column of a data table so each value is announced with its heading.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <th>
- CSS class: .data-table-th
- Interactive: no

## Composition

- Pattern: Table/Head/Body/Foot/Col/Row/Data
- Parent: data-table

## Key Behaviors

- Renders as a `<th>` element with `scope="col"` by default
- Intended to live inside a DataTableRow within DataTableHead, where it labels a column
- Accepts optional `colspan` / `rowspan` for grouped header cells
- Accepts an alternative `scope` (e.g. `"colgroup"` for grouped headers)
- Renders header text via children
- Spreads `restProps` onto the `<th>` element

## ARIA

- `scope="col"` associates the header with its column for assistive technologies
- Use `scope="colgroup"` together with `colspan` for grouped column headers

## Sorting

- `sort` sets `aria-sort`; `sortOrder` sets `data-sort-order`; both are absent by default
- `onsort` puts the content in a `<button type="button" class="data-table-th-sort-button">`, with `aria-sort="none"` until
  `sort` says otherwise, and calls it with the next direction: ascending, descending, none
- The consumer reorders the rows; the component holds no data
- Svelte, React, Solid: `sort`, `sortOrder`, `onsort` / `onSort`; Vue: listen with `@sort`; Angular: `[sortable]`, `[sort]`,
  `[sortOrder]`, `(sortChange)`; Blazor: `Sort`, `SortOrder`, `OnSort`; Nunjucks: `sort`, `sortOrder`, `sortable` (your
  script or form acts on the button)

## Keyboard

- No keyboard interactions of its own. A sort button is a native button and takes a button's keys; inside a grid table the
  table's own keys reach it

## Props

- `colspan`: number (optional) -- number of columns this header cell spans
- `rowspan`: number (optional) -- number of rows this header cell spans
- `scope`: `"col" | "row" | "colgroup" | "rowgroup"` (default: `"col"`) -- header scope
- `children`: optional -- header cell content
- `...restProps`: Any additional HTML attributes passed to the `<th>` element

## Acceptance Criteria

- [ ] Renders <th> element with class="data-table-th"
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

Not in the Web Components catalog, by design. A custom element between a `<table>` and its sections, rows or cells
breaks the content model, and the only form that avoids it, a customized built-in element, does not work in Safari. Without a
framework, write the native element with this component's class hook, or use the HTML catalog's markup. See
[the Web Components spec](https://github.com/LilyDesignSystem/lily-design-system/blob/main/lily-design-system-web-components-headless/spec/index.md).

## References

- Documentation: index.md
- CSS class: .data-table-th in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/data-table-th.html
- WAI-ARIA Table Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/table/
- WAI Tutorial on Tables: https://www.w3.org/WAI/tutorials/tables/
