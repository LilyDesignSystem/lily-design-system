# TabBarButton

One tab button within a TabBar's `role="tablist"`. Renders a native `<button role="tab">` with roving tabindex (0 when selected, -1 otherwise).

- Element: `<lily-tab-bar-button>`

## Usage

From the Storybook story, `components/tab-bar-button.stories.ts`.

```html
<lily-tab-bar-button
  selected
  controls="panel-general"
  >General</lily-tab-bar-button
>
```

## Attributes

- `selected` — presence-based boolean; whether this tab is active.
- `controls` — REQUIRED. Id of the associated tabpanel, via aria-controls.

## References

- `components/tab-bar-button/index.md` (canonical contract)
- WAI-ARIA Tab Role: https://www.w3.org/TR/wai-aria-1.2/#tab
