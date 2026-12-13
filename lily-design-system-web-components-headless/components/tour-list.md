# TourList

A guided-walkthrough list: a plain `<ol>` of TourListItem steps (no role="dialog", which would hide the list semantics, and no aria-modal: it is not modal — tasks.md P18-T6), shown/hidden via its own `active` attribute (bindable — `el.toggleAttribute("active")` works both ways, matching Dialog's `open` idiom in this catalog). Stateless about which step is current; the consumer drives that via its TourListItem children.

- Element: `<lily-tour-list>`

## Usage

From the Storybook story, `components/tour-list.stories.ts`.

```html
<lily-tour-list
  label="Getting started"
  active
  ><li>Welcome to the app!</li>
  <li>Here are the features.</li></lily-tour-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the list of steps, via aria-label.
- `active` — presence-based boolean; bindable. Absent by default (the tour starts hidden).
- `...rest` — spread onto the `<ol>`.

## Keyboard

Escape closes (removes the `active` attribute) and fires a bubbling, composed "lily-close" CustomEvent — matching Dialog's contract.

## References

- `components/tour-list/index.md` (canonical contract)
- WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
