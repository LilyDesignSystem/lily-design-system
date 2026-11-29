# HeroHeadline

A full-bleed hero section with headline overlaid on media.

See `components/hero-headline/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Media`: RenderFragment — the image or video, before the children
- `CssClass`: string — extra CSS classes appended to `hero-headline`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<HeroHeadline Label="...">
    Content
</HeroHeadline>
```
