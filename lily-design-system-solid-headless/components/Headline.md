# Headline

A page or article headline composition: a heading at a configurable level (default `<h1>`), with optional `subtitle` (the dek) and `byline` slots rendered below it. Wraps everything in a `<div class="headline">` so consumer CSS can target the whole composition.

## Props

- `class` — string, optional. CSS class name.
- `level` — 1 | 2 | 3 | 4 | 5 | 6, default 1. Heading level.
- `children` — JSX.Element, required. Heading text.
- `subtitle` — JSX.Element, optional. Subtitle/dek content.
- `byline` — JSX.Element, optional. Byline area.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- The chosen heading level appears in the page outline; pick the correct level for where the headline sits in the document
