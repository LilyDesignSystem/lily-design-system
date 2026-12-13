# PhotoPack

A `<div role="group">` collecting multiple FeaturePhoto (or similar) components together. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Layout (grid, masonry, row) is entirely the consumer's CSS.

- Element: `<lily-photo-pack>`

## Usage

From the Storybook story, `components/photo-pack.stories.ts`.

```html
<lily-photo-pack label="Holiday photos"
  ><figure>Beach</figure>
  <figure>Mountains</figure>
  <figure>City</figure></lily-photo-pack
>
```

## Attributes

- `label` — REQUIRED. Accessible label for the photo collection, via aria-label.

## References

- `components/photo-pack/index.md` (canonical contract)
