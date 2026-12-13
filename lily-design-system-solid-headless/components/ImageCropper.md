# ImageCropper

A headless container for cropping and resizing an image to a selected region. Renders a `<div>` with role="application" and an accessible label. Commonly used in avatar editors, media upload flows, and document scanning workflows. The consumer provides the actual cropping implementation (HTML canvas, SVG overlay, or a third-party cropping library).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible description of the cropping region via aria-label.
- `children` — JSX.Element, required. Cropping surface (canvas, image with overlay, or other mechanism).
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Usage

```tsx
<ImageCropper label="Crop image">
  <canvas
    width="400"
    height="400"
  ></canvas>
</ImageCropper>
```

```tsx
<ImageCropper label="Crop your avatar">
  <canvas
    width="400"
    height="400"
  ></canvas>
</ImageCropper>
```

```tsx
<ImageCropper label="Select crop region">
  <img
    src="photo.jpg"
    alt="Uploaded photo"
  />
</ImageCropper>
```

## Keyboard

- None — pointer-based interactions are handled by the consumer-provided cropping surface.

## Accessibility

- role="application" indicates a complex widget with custom pointer interactions
- aria-label provides an accessible description of the image cropper purpose
- Assistive technologies pass keyboard events through to the application

## Internationalization

- The label prop externalizes the accessible description for localization

## References

- WAI-ARIA application role: https://www.w3.org/TR/wai-aria-1.2/#application
