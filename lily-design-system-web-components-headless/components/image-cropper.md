# ImageCropper

A headless container for cropping and resizing an image to a selected region. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer supplies the actual image and crop overlay UI (image, canvas, SVG handles, or a third-party cropping library) as light-DOM children.

- Element: `<lily-image-cropper>`

## Usage

From the Storybook story, `components/image-cropper.stories.ts`.

```html
<lily-image-cropper label="Crop your profile photo"
  ><img
    src="https://placehold.co/400x400"
    alt="Photo to crop"
/></lily-image-cropper>
```

## Attributes

- `label` — REQUIRED. Accessible description of the image cropper, via aria-label.

## References

- `components/image-cropper/index.md` (canonical contract)
- WAI-ARIA application Role: https://www.w3.org/TR/wai-aria-1.2/#application
