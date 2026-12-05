# RailNav

a named navigation rail that folds to icons and expands again

- Renders a `<nav>` named by `label`, with `data-state="expanded"` or `"compact"` for theme CSS
- With `collapsible` (the default), renders a fold button, `rail-nav-toggle`, before the content. Its text is `collapseLabel` while expanded and `expandLabel` while compact; it is the same element in both, so it keeps focus
- Compact, the button also reveals that text beside it on hover and keyboard focus
- `expanded` is the application's to read and set: to remember a preference, or to expand the rail and move focus into a search field
- The content is the consumer's: usually a list of `rail-link`s
- Handles no routing, breakpoint, storage or search

## Props

- `label`: string (required) -- accessible name of the navigation
- `expanded`: boolean (default: true) -- bindable. React and Solid: `expanded` with `onExpandedChange`, or `defaultExpanded`. Web Components: the `compact` attribute and a `lily-change` event. Blazor: `Expanded` with `ExpandedChanged`. Nunjucks and Alpine: see their docs
- `collapsible`: boolean (default: true) -- false renders no fold button, for a rail inside a `drawer`
- `expandLabel`: string (required while collapsible) -- the fold button's text while compact
- `collapseLabel`: string (required while collapsible) -- the fold button's text while expanded
- `icon`: slot (optional) -- the fold button's icon, decorative
- `children`: slot -- the list of rail links
- `...restProps`: unknown -- additional attributes spread onto the `<nav>`
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

Nunjucks params are described at the top of `macro.njk`. Load `components/rail-nav/rail-nav.js` and call `autoInit()`.

## Usage

```njk
{% from "components/rail-nav/macro.njk" import railNav %}
{% from "components/rail-link/macro.njk" import railLink %}
{% call railNav({ label: "Main", expandLabel: "Expand navigation", collapseLabel: "Collapse navigation" }) %}
  <ul><li>{{ railLink({ href: "/roadmaps", label: "Roadmaps", initials: "Ro", current: true }) }}</li></ul>
{% endcall %}
```

## Keyboard

- Tab / Shift+Tab: the fold button, then each link
- Enter / Space: fold or expand; focus stays on the button
- Escape: hide a revealed label, without closing a surrounding dialog or drawer
