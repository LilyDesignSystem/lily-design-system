# SectionHeading

A `<header>` introducing a major content section: an optional eyebrow above the heading, the required heading itself (level 2-6), and an optional subtitle below. Purely passive — no JavaScript behaviour.

- Element: `<lily-section-heading>`

## Usage

From the Storybook story, `components/section-heading.stories.ts`.

```html
<lily-section-heading
  heading="Designed for healthcare"
  eyebrow="Why Lily"
  subtitle="Patient-first, clinician-tested, accessible by default."
  level="2"
></lily-section-heading>
```

## Attributes

- `heading` — REQUIRED. Main heading text.
- `eyebrow` — optional. Rendered in `<p class="section-heading-eyebrow">` above the heading.
- `subtitle` — optional. Rendered in `<p class="section-heading-subtitle">` below the heading.
- `level` — "2" | "3" | "4" | "5" | "6", default "2".

## References

- `components/section-heading/index.md` (canonical contract)
