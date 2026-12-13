# GraphicBlock

A `<figure role="img">` wrapper for charts and graphics, pairing the consumer's chart/graphic content with structural metadata: title, description, and notes/source, gathered inside a `<figcaption>`.

- Element: `<lily-graphic-block>`

## Usage

From the Storybook story, `components/graphic-block.stories.ts`.

```html
<lily-graphic-block
  label="Quarterly revenue chart"
  title="Revenue"
  description="By quarter, in thousands of dollars"
  notes="Source: internal reporting"
  ><svg
    viewBox="0 0 100 40"
    aria-hidden="true"
  >
    <rect
      width="100"
      height="40"
    ></rect></svg
></lily-graphic-block>
```

## Attributes

- `label` — REQUIRED. Accessible label describing the graphic, via aria-label.
- `title` — optional. Title displayed above the graphic.
- `description` — optional. Description text below the title.
- `notes` — optional. Notes/source text below the graphic.

## References

- `components/graphic-block/index.md` (canonical contract)
