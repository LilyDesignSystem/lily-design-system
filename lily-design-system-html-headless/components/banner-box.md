# BannerBox

A banner box that is inside a banner component, using flexbox horizontal.

## Usage

```html
<div
  class="banner"
  role="region"
  aria-live="polite"
  aria-label="Announcement"
>
  <div
    class="banner-box"
    role="group"
    aria-label="Announcement"
  >
    <span>Message text</span>
    <button>Action</button>
  </div>
</div>
```

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="banner-box"
  role="group"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>
```

## Attributes

class — CSS class name(s) provided by consumer aria-label — optional accessible name

## Notes

- Consumer applies flexbox styles: display: flex; flex-direction: row;
- Intended to be placed inside a Banner component
