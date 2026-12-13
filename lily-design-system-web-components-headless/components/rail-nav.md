# RailNav

A named navigation rail: expanded (icons and labels) or compact (icons only). The host builds a `<nav class="rail-nav">` around its children, with data-state for theme CSS.

- Element: `<lily-rail-nav>`

## Usage

From the Storybook story, `components/rail-nav.stories.ts`.

```html
<lily-rail-nav
  label="Main"
  expand-label="Expand navigation"
  collapse-label="Collapse navigation"
  >RailNav</lily-rail-nav
>
```

## Attributes

- label — REQUIRED. Accessible name of the navigation.
- compact — present: folded to icons. Set or remove it to control the rail.
- collapsible — "false": no fold button (inside a drawer).
- expand-label — the fold button's text while compact.
- `collapse-label` — the fold button's text while expanded.

A child with slot="icon" becomes the fold button's icon. Events: "lily-change" (bubbling, composed), with detail.expanded, after the button is pressed.
