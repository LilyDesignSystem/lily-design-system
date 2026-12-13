# ShowMore

A "show more / show less" disclosure for clamped content. The custom element stands in for the root div (applySelfClassName). It builds `.show-more-content` (holding the consumer's children, always present in the accessibility tree) and a `.show-more-button` `<button>` with aria-expanded / aria-controls. The clamp itself is consumer CSS keyed on `data-expanded`; no inline style, no `hidden`.

- Element: `<lily-show-more>`

## Usage

From the Storybook story, `components/show-more.stories.ts`.

```html
<lily-show-more
  more-label="Show more"
  less-label="Show less"
  ><p>Long content that a consumer clamps with CSS.</p></lily-show-more
>
```

## Attributes

- `more-label` — REQUIRED. Button text while collapsed.
- `less-label` — REQUIRED. Button text while expanded.
- `expanded` — presence-based boolean; bindable via the attribute.

## Keyboard

Enter / Space toggle (native `<button>`).

## References

- `components/show-more/index.md` (canonical contract)
