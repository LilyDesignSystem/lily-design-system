# MedicalBannerBox

A headless layout component designed to be placed inside a MedicalBanner. Renders a `<div>` with data-context="medical" that the consumer styles with flexbox horizontal layout to arrange medical banner content items side by side.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name via aria-label.
- `children` — JSX.Element, required. The medical banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MedicalBannerBox>content</MedicalBannerBox>
```

## Keyboard

- None (passive layout element)

## Accessibility

- No additional ARIA required; parent MedicalBanner provides landmark
- Optional aria-label via label prop
- data-context="medical" for medical context
