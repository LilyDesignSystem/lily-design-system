# ConvertDiv

A headless part of ConvertDiv: a group that converts a value from one unit into another, such as dollars into euros or miles into kilometres. Contract: a plain `<div>` with the base class and children; role="group" named by `label`. Converts nothing and carries no strings of its own.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name of the group (aria-label).
- `children` — JSX.Element, optional. The content.
- `...restProps` — additional HTML attributes spread onto the root.
