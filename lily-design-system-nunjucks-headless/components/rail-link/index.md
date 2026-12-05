# RailLink

a link in a navigation rail: an icon or initials with its label, one native link in both states

- Renders one native `<a href>`, the same element expanded and compact, so opening in a new tab, copying the address and every other link behaviour stay the browser's
- Holds a `rail-link-icon` (the icon, or else `initials`) and a `rail-link-label`; the theme hides the label visually while compact, never with `display: none`
- Inside a compact `rail-nav`, reveals the label beside it on hover and keyboard focus (a sibling `rail-link-tooltip`); expanded, or outside a rail, it reveals nothing

## Props

- `href`: string (required) -- where the link goes
- `label`: string (required) -- the destination's full name
- `initials`: string (optional) -- shown as the icon without one, decorative
- `current`: boolean (default: false) -- this is the current page
- `icon`: slot (optional) -- decorative. Web Components: the element's children. Nunjucks: `iconHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<a>`. Angular: `target` and `rel`
- Delay: a revealed label shows at once and hides 100 ms after the pointer leaves; both are fixed

Nunjucks params are described at the top of `macro.njk`. Load `components/rail-nav/rail-nav.js` and call `autoInit()`.

## Usage

```njk
{% from "components/rail-link/macro.njk" import railLink %}
{{ railLink({ href: "/roadmaps", label: "Roadmaps", initials: "Ro", current: true }) }}
```

## Keyboard

- Tab / Shift+Tab: move to the link
- Enter: follow it
- Escape: hide a revealed label, without closing a surrounding dialog or drawer
