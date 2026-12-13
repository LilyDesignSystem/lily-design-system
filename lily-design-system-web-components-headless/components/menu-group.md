# MenuGroup

A labeled section of menu items within a menu (Adobe Spectrum-inspired). A `<div role="group">`; the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

- Element: `<lily-menu-group>`

## Usage

From the Storybook story, `components/menu-group.stories.ts`.

```html
<lily-menu-group label="File"
  ><div role="menuitem">Open</div>
  <div role="menuitem">Save</div></lily-menu-group
>
```

## Attributes

- `label` — REQUIRED. Section heading text and aria-label.

## Usage notes

- `<lily-menu-group label="File">` <!-- consumer's menu-item children -->
- `</lily-menu-group>`

## References

- `components/menu-group/index.md` (canonical contract)
