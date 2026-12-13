# ImageCropper

A container for cropping and resizing an image to a selected region.

- HTML tag: `<div>`
- CSS class: `image-cropper`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="image-cropper"
  role="application"
  aria-label=""
  tabindex="0"
  x-lily-cropper
>
  <!-- Consumer provides the image and the crop overlay (canvas, SVG handles or a cropping library) -->
</div>
```

## Keyboard

the arrows move the crop and Alt+arrows resize it, Shift ten steps at a time; Home/End jump along the row

## Accessibility

role="application" with aria-label naming the cropping purpose; the rectangle is in data-crop-x, -y, -width and -height

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
