# MedicalBannerBox

A headless layout component designed to be placed inside a MedicalBanner. Renders a `<div>` with data-context="medical" that the consumer styles with flexbox horizontal layout to arrange medical banner content items side by side.

## Props

- `className` — string, optional. CSS class name.
- `label` — string, optional. Accessible name via aria-label.
- `children` — ReactNode, required. The medical banner box content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<MedicalBanner label="Patient summary">
  <MedicalBannerBox>
    <strong>John Smith</strong>
    <span>DOB: 15/03/1985</span>
    <span>NHS: 123 456 7890</span>
    <span>Ward: Cardiology B</span>
  </MedicalBannerBox>
</MedicalBanner>
```

```tsx
<MedicalBannerBox>content</MedicalBannerBox>
```

## Keyboard

- None (passive layout element)

## Accessibility

- No additional ARIA required; parent MedicalBanner provides landmark
- Optional aria-label via label prop
- data-context="medical" for medical context
