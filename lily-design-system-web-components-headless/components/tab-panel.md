# TabPanel

A `<div role="tabpanel" tabindex="0">` associated with a tab in a tab bar. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-tab-panel>`

## Usage

From the Storybook story, `components/tab-panel.stories.ts`.

```html
<lily-tab-panel
  label="Details"
  selected
  >Details content for the selected tab.</lily-tab-panel
>
```

## Attributes

- `label` — REQUIRED unless labelled-by is present. Accessible name, via aria-label.
- `labelled-by` — id of the controlling tab; when present, used as aria-labelledby and aria-label is omitted.
- `selected` — presence-based boolean; bindable. The `hidden` attribute reflects !selected.

## References

- `components/tab-panel/index.md` (canonical contract)
