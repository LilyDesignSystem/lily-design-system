# Picture

A headless wrapper around the native picture element: the browser chooses among the source children (by media query, image type or resolution) and falls back to the img child. Renders a `<picture class="picture">` in light DOM and moves the host's children (the source and img elements) into it. Carries no strings of its own; the img's alt is the consumer's.

- Element: `<lily-picture>`

## Usage

From the Storybook story, `components/picture.stories.ts`.

```html
<lily-picture
  ><source
    srcset="wide.webp"
    media="(min-width: 800px)"
    type="image/webp" />
  <img
    src="small.jpg"
    alt="A lily in bloom"
    width="320"
    height="200"
/></lily-picture>
```

## Attributes

none. Other attributes (id, data-_, aria-_) are passed through to the `<picture>`.

## References

- `components/picture/index.md` (canonical contract)
