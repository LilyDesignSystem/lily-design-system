# SectionHeading

A styled heading introducing a major content section, with optional eyebrow and subtitle. Renders a semantic `<header>` wrapping an <h{level}> and optional eyebrow/subtitle paragraphs.

## Props

- `class` — string, optional. CSS class name appended to root.
- `heading` — string, REQUIRED. Main heading text.
- `eyebrow` — string, optional. Eyebrow text rendered above the heading.
- `subtitle` — string, optional. Subtitle text below the heading.
- `level` — 2 | 3 | 4 | 5 | 6, default 2. Heading level (renders `<h2>`–`<h6>`).
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<SectionHeading
  eyebrow="Features"
  heading="Why choose us"
  subtitle="A short tagline."
  level={2}
/>
```

## Accessibility

- `<header>` landmark inside the section
- Heading element provides hierarchical semantics

## Internationalization

- All user-facing strings are consumer-supplied
