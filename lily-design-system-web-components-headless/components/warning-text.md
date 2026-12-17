# WarningText

A short warning: an optional decorative icon and one bold line of text (the GOV.UK and DHCW warning-text pattern). The canonical root is a plain `<div>`, so the custom element stands in for it directly (see lib/dom-utils.applySelfClassName) and keeps its own attributes as the rest props.

Light DOM has no real `<slot>`: the optional icon is a child marked `slot="icon"` (the icon-list-item technique). It moves into `<span class="warning-text-icon" aria-hidden="true">`; every other child (the consumer's visually hidden prefix, then the text) moves into `<strong class="warning-text-text">`. Lily bundles no icon and no strings.

- Element: `<lily-warning-text>`

## Usage

From the Storybook story, `components/warning-text.stories.ts`.

```html
<lily-warning-text
  ><span slot="icon">!</span><span class="screen-reader-span">Warning&nbsp;</span>You can be fined
  up to £5,000 if you do not register.</lily-warning-text
>
```

## Usage notes

- `<lily-warning-text>` `<span slot="icon">`!`</span>` `<span class="screen-reader-span">`Warning&nbsp;`</span>`You can be fined if you do not register.
- `</lily-warning-text>`

## References

- `components/warning-text/index.md` (canonical contract)
- GOV.UK Warning text: https://design-system.service.gov.uk/components/warning-text/
