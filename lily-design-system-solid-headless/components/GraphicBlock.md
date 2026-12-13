# GraphicBlock

A wrapper for charts and graphics that pairs the visual (in `children`) with structural metadata: title, description, and notes/source. Renders a `<figure role="img">` with an aria-label so the whole graphic announces as a single image to assistive tech, and gathers the title + description + notes inside a `<figcaption>` when any of them are present.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label describing the graphic.
- `title` — string, optional. Title displayed above the graphic.
- `description` — string, optional. Description text below the title.
- `notes` — string, optional. Notes/source text below the graphic.
- `children` — JSX.Element, required. The graphic/chart content.
- `...restProps` — additional HTML attributes spread onto the `<figure>`.

## Accessibility

- role="img" + aria-label exposes the figure as a single labelled image
- The visible title/description/notes give sighted users the same context
