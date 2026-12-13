# Caption

A native `<figcaption>`, as Svelte renders it, for use inside a `<figure>` (or `<lily-figure>`). The consumer's light-DOM children are moved into it. Known limitation: the `<lily-caption>` host sits between the `<figure>` and the `<figcaption>`, so a browser may not take the figure's name from it; give the figure aria-labelledby pointing at the caption's id. A table's caption is a native `<caption>` inside the table.

- Element: `<lily-caption>`

## Usage

From the Storybook story, `components/caption.stories.ts`.

```html
<lily-caption>Table 1: Quarterly sales by region</lily-caption>
```

## Attributes

none beyond the base class + rest-props.

## References

- `components/caption/index.md` (canonical contract)
