# Tour

A tour guide, such as for sightseeing, or pathways, or demonstrations, etc. — the outer container in the Tour/List/ListItem composition pattern. Renders a `<div>`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

Like the Svelte canonical implementation (tasks.md P18-T13), Tour is a non-modal role="dialog" with an `active` attribute and Escape-to-close. It sets no aria-modal (tasks.md P18-T6): a tour points at parts of the real page and often asks the user to try them, so the page must stay usable, and nothing here makes it inert. TourList keeps its own `active`/Escape, as in Svelte, and its `<ol>` keeps its list semantics (no role="dialog").

- Element: `<lily-tour>`

## Usage

From the Storybook story, `components/tour.stories.ts`.

```html
<lily-tour
  label="Patient record system walkthrough"
  active
  ><lily-tour-list
    label="Getting started"
    active
    ><lily-tour-list-item
      label="Welcome"
      current
      step-number="1"
      total-steps="1"
      >Welcome to the app!</lily-tour-list-item
    ></lily-tour-list
  ></lily-tour
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the tour, via aria-label.
- `active` — boolean. Whether the tour is shown; hidden while absent. Escape inside the tour removes it and dispatches a bubbling `lily-close` event.

## References

- `components/tour/index.md` (canonical contract)
- `components/tour-list.ts` (its own active/Escape, as in Svelte)
- WAI-ARIA Practices: https://www.w3.org/WAI/ARIA/apg/
