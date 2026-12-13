# LightboxDialog

LightboxDialog — a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery. The host `<lily-lightbox-dialog>` wraps a native `<dialog>` opened with showModal() while the host has `open`, so the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener. Previous and next only report: `previous` and `next` events (and onPrevious / onNext properties); the consumer swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in right-to-left.

- Element: `<lily-lightbox-dialog>`

## Usage

From the Storybook story, `components/lightbox-dialog.stories.ts`.

```html
<lily-lightbox-dialog
  open
  label="Harbour at dawn, photo 1 of 3"
  close-label="Close"
  previous-label="Previous photo"
  next-label="Next photo"
  ><p>The picture goes here.</p>
  <span caption>Boats moored in the harbour at dawn.</span></lily-lightbox-dialog
>
```

## Attributes

open, label, close-label (required), previous-label, next-label.

## Children

the picture; a child with the `caption` attribute is the caption. Closing dispatches `lily-close`.
