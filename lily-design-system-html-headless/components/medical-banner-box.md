# MedicalBannerBox

A medical banner box inside a medical banner, using flexbox horizontal.

- HTML tag: `<div>`
- CSS class: `medical-banner-box`

## Usage

```html
<div
  class="medical-banner"
  role="region"
  aria-live="polite"
  aria-label="Patient summary"
  data-context="medical"
>
  <div
    class="medical-banner-box"
    role="group"
    aria-label="Patient details"
    data-context="medical"
  >
    <span>Patient: John Smith</span>
    <span>NHS: 123 456 7890</span>
  </div>
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="medical-banner-box"
  role="group"
  aria-label=""
  data-context="medical"
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

data-context="medical", optional aria-label
