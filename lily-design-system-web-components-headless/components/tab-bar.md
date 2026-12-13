# TabBar

A `<div role="tablist">` container with built-in arrow-key navigation between `[role="tab"]` descendants (rendered by TabBarButton). No native element behaviour is worth deferring to for a plain `<div>`, so the custom element instance itself stands in for the wrapper (see lib/dom-utils.applySelfClassName).

- Element: `<lily-tab-bar>`

## Usage

From the Storybook story, `components/tab-bar.stories.ts`.

```html
<lily-tab-bar label="Medication information"
  ><lily-tab-bar-button
    selected
    controls="panel-about"
    >About this medicine</lily-tab-bar-button
  ><lily-tab-bar-button controls="panel-dosage">Dosage</lily-tab-bar-button
  ><lily-tab-bar-button controls="panel-side-effects"
    >Side effects</lily-tab-bar-button
  ></lily-tab-bar
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the tab list, via aria-label.

## Keyboard

- `ArrowRight` — focus the next tab, wrapping to the first (ArrowLeft in right-to-left).
- `ArrowLeft` — focus the previous tab, wrapping to the last (ArrowRight in right-to-left).
- ArrowDown / ArrowUp instead, when aria-orientation is vertical; a disabled tab is passed over.
- `Home` — focus the first tab.
- `End` — focus the last tab.

## References

- `components/tab-bar/index.md` (canonical contract)
- WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/
