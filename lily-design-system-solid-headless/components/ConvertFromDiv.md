# ConvertFromDiv

A headless part of ConvertDiv: the source side of a conversion, holding the value and unit to convert from. Contract: a plain `<div>` with the base class and children. Converts nothing and carries no strings of its own.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, optional. The content.
- `...restProps` — additional HTML attributes spread onto the root.
