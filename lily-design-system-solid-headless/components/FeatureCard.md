# FeatureCard

A large content card with a prominent image positioned alongside or above the text. Renders an `<article>` landmark with a heading, optional description, optional image, and a children slot for CTAs or extras.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `heading` — string, REQUIRED. Card heading.
- `imagePosition` — "start" | "end" | "top", default "start". Image placement (exposed as data-image-position).
- `imageUrl` — string, optional. Image source URL.
- `imageAlt` — string, optional. Alt text for the image.
- `description` — string, optional. Body text.
- `label` — string, optional. aria-label override (defaults to heading).
- `children` — JSX.Element, optional. Additional content (e.g., CTAs).
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<FeatureCard
  heading="Privacy first"
  description="Designed to protect your data."
  imageUrl="/images/feature.png"
  imageAlt="Lock illustration"
  imagePosition="start"
>
  <a href="/learn-more">Learn more</a>
</FeatureCard>
```

## Accessibility

- Uses an `<article>` landmark with aria-label
- Image alt text is consumer-provided

## Internationalization

- All user-facing strings are consumer-supplied
