# InputGroup

A `<div role="group">` wrapping a consumer-supplied input with optional prefix/suffix addons. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element.

Prefix and suffix are "slots" per the canonical contract; since this catalog is light-DOM only (no shadow root, no real `<slot>`), a slotted child is marked `slot="prefix"` / `slot="suffix"` and this component distributes it into the matching addon `<span>` — the same convention FeaturePhoto uses for its caption/credit slots.

- Element: `<lily-input-group>`

## Usage

From the Storybook story, `components/input-group.stories.ts`.

```html
<lily-input-group label="Amount"
  ><span slot="prefix">$</span><input type="number" /><span slot="suffix"
    >USD</span
  ></lily-input-group
>
```

## Attributes

- `label` — optional; aria-label for the group.

## Usage notes

- `<lily-input-group label="Amount">` `<span slot="prefix">`$`</span>` `<input type="number">` `<span slot="suffix">`USD`</span>`
- `</lily-input-group>`

## References

- `components/input-group/index.md` (canonical contract)
