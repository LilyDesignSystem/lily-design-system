# Byline

Author attribution with optional publish and update timestamps. Renders a `<div>` containing the author content (children) plus two named slots — `published` and `updated` — that the consumer fills with `<time>` elements. Inspired by the Reuters Graphics Byline pattern.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Author names/links.
- `published` — JSX.Element, optional. Publish date/time (typically a `<time>`).
- `updated` — JSX.Element, optional. Last updated date/time (typically a `<time>`).
- `...restProps` — additional HTML attributes spread onto the `<div>`.
