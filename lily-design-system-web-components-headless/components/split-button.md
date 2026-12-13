# SplitButton

A `<div role="group">` containing a primary action button and a menu trigger button, followed by a menu container. Self-is-wrapper (see lib/dom-utils.applySelfClassName) for the outer group div — its two buttons and menu container are real child elements this component builds, not a further wrapped "real native element" the way pattern 1 components do, since the group itself has no single native tag to defer to.

DEVIATION FLAG: the canonical framework docs (components/split-button/ AGENTS.md) describe `menuOpen` as consumer-owned via an `onMenuToggle` callback prop — appropriate for a framework with external state and a re-render loop. There is no such thing here. This component instead manages its own open/closed state internally and reflects it via aria-expanded/hidden only, following exactly the plain-HTML sibling's own script (lily-design-system-html-headless/components/ split-button.html), which is the closest idiom to "no framework runtime" and already implements: click-to-toggle, Escape-to-close with focus returned to the trigger, and click-outside-to-close. It also dispatches two bubbling, composed CustomEvents so a consumer can still observe interaction without polling attributes: "lily-primary-click" (fired when the primary button is clicked) and "lily-menu-toggle" (detail: { open: boolean }, fired when the menu's open state changes).

- Element: `<lily-split-button>`

## Usage

From the Storybook story, `components/split-button.stories.ts`.

```html
<lily-split-button
  label="Save options"
  primary-label="Save"
  menu-label="More save options"
  ><div role="menuitem">Save as draft</div>
  <div role="menuitem">Save and close</div></lily-split-button
>
```

## Attributes

- `label` — REQUIRED. aria-label for the `<div role="group">` wrapper.
- `primary-label` — REQUIRED. Visible text for the primary action button.
- `menu-label` — REQUIRED. aria-label for the menu trigger button.
- `menu-open` — presence-based boolean; initial open state of the menu.
- `disabled` — presence-based boolean; propagates to both buttons.

The `children` slot is menu content only (moved into `.split-button-menu`) — the primary/trigger buttons get their text from the primary-label/menu-label attributes instead, since those are plain strings, not markup, per the canonical contract.

## References

- `components/split-button/index.md` (canonical contract)
- lily-design-system-html-headless/components/split-button.html (behaviour idiom)
- WAI-ARIA Menu Button pattern: https://www.w3.org/WAI/ARIA/apg/patterns/menu-button/
