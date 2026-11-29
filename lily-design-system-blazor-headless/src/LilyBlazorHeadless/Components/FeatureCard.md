# FeatureCard

A large content card with a prominent image positioned alongside or above the text.

See `components/feature-card/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Heading`, `ImageUrl`, `ImageAlt`, `Description`: the card's parts, rendered with a `Heading`; it names the card without a `Label`
- `CssClass`: string — extra CSS classes appended to `feature-card`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<FeatureCard>
    Content
</FeatureCard>
```
