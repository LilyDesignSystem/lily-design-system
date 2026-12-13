# Pictogram

A `<figure>` pairing an icon with a title and description in a centered or side layout. The icon is a REQUIRED slot — a light-DOM child marked `slot="icon"` — not the component's default children, since children are reserved for overriding the description.

- Element: `<lily-pictogram>`

## Usage

From the Storybook story, `components/pictogram.stories.ts`.

```html
<lily-pictogram
  layout="centered"
  heading="Privacy"
  description="Your data stays on your device."
  ><span
    slot="icon"
    style="font-size: 2rem;"
    >🔒</span
  ></lily-pictogram
>
```

## Attributes

- `layout` — "centered" | "side", default "centered". Exposed as data-layout.
- `heading` — optional. Rendered as `<h3 class="pictogram-heading">`.
- `description` — optional. Rendered as `<p class="pictogram-description">`; overridden by any remaining light-DOM children (besides the icon slot).
- `label` — optional. aria-label override.

A `[slot="icon"]` light-DOM child is REQUIRED and is moved into `<div class="pictogram-icon" aria-hidden="true">`.

## References

- `components/pictogram/index.md` (canonical contract)
