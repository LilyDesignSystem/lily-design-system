# BannerBox

A flexbox-horizontal box intended to be placed inside a Banner. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The parent Banner provides the landmark role and the aria-live region; this component contributes only the layout container.

- Element: `<lily-banner-box>`

## Usage

From the Storybook story, `components/banner-box.stories.ts`.

```html
<lily-banner-box
  ><span>A new version is available.</span> <button type="button">Refresh</button></lily-banner-box
>
```

## Attributes

- `label` — optional. Accessible name via aria-label.

## References

- `components/banner-box/index.md` (canonical contract)
