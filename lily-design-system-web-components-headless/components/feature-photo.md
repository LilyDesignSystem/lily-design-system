# FeaturePhoto

A `<figure class="feature-photo">` with an `<img>` and an optional `<figcaption>` built from `caption` and `credit` light-DOM slots — since this catalog uses light DOM (no shadow root), "slot" here means a child element marked `slot="caption"` / `slot="credit"`, which this component distributes into the figcaption itself, the same technique every other light-DOM Web Components library uses in place of a real `<slot>`.

- Element: `<lily-feature-photo>`

## Usage

From the Storybook story, `components/feature-photo.stories.ts`.

```html
<lily-feature-photo
  src="https://placehold.co/640x360"
  alt="A rescue dog"
  ><span slot="caption">A rescue dog at the shelter.</span
  ><span slot="credit">Photo: Jane Doe</span></lily-feature-photo
>
```

## Attributes

- `src`, `alt` — REQUIRED. Image source and alt text.
- `loading` — "lazy" | "eager", default "lazy".
- `width`, `height` — optional; set on the `<img>` to reserve layout space.

## Usage notes

- `<lily-feature-photo src="…" alt="…">` `<span slot="caption">`A rescue dog at the shelter.`</span>` `<span slot="credit">`Photo: Jane Doe`</span>`
- `</lily-feature-photo>`

## References

- `components/feature-photo/index.md` (canonical contract)
