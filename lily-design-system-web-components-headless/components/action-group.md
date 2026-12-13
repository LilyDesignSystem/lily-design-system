# ActionGroup

A `<div role="group">` of action buttons that can collapse to an overflow menu when space is constrained. No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the group wrapper (see lib/dom-utils.applySelfClassName); the overflow trigger `<button>` and overflow panel `<div>` are extra elements built alongside it, the same way Alert builds its heading `<p>``<strong>`.

This catalog has no shadow root, so a real named `<slot>` is unavailable. The light-DOM equivalent used here: any direct child carrying slot="overflow" is moved into the overflow panel, and the trigger only renders when at least one such child exists — matching the framework ports' "the overflow trigger only renders when the `overflow` slot/prop is provided" contract.

- Element: `<lily-action-group>`

## Usage

From the Storybook story, `components/action-group.stories.ts`.

```html
<lily-action-group
  label="Document actions"
  overflow-label="More actions"
  ><button type="button">Save</button><button type="button">Discard</button>
  <div slot="overflow">
    <button
      type="button"
      role="menuitem"
    >
      Archive</button
    ><button
      type="button"
      role="menuitem"
    >
      Duplicate
    </button>
  </div></lily-action-group
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the group, via aria-label.
- `overflow-open` — presence-based boolean; bindable. Reflects onto the overflow trigger's aria-expanded and the overflow panel's hidden attribute.
- `overflow-label` — optional aria-label for the overflow trigger button.

## Children

- Visible action buttons — plain children, left in place.
- Overflow menu content — children carrying slot="overflow".

Fires a bubbling, composed "lily-overflow-toggle" CustomEvent<{ open }> when the overflow trigger is activated (the onOverflowToggle callback's equivalent).

## References

- `components/action-group/index.md` (canonical contract)
