# AvatarImage

A single `<img class="avatar-image">`. Composes inside Avatar / AvatarGroup elsewhere in the catalog, but stands alone here — it takes no children, since `<img>` is a void element.

- Element: `<lily-avatar-image>`

## Usage

From the Storybook story, `components/avatar-image.stories.ts`.

```html
<lily-avatar-image
  src="https://placehold.co/64"
  alt="Ada Lovelace"
></lily-avatar-image>
```

## Attributes

- `src` — REQUIRED. Image URL.
- `alt` — REQUIRED. Accessible alt text.

## References

- `components/avatar-image/index.md` (canonical contract)
