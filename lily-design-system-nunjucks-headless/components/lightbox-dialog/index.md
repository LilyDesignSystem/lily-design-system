# LightboxDialog

a modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery

- Renders, while open, a `<dialog>` holding `lightbox-dialog-close`, a `lightbox-dialog-figure` with the picture and an optional `lightbox-dialog-caption`, then optional `lightbox-dialog-previous` and `lightbox-dialog-next` buttons
- Opens with `showModal()`: the page behind is inert, Tab stays inside, Escape closes, and focus returns to the opener
- Previous and next only report; the consumer swaps the picture and the label, and decides whether to wrap round at the ends
- Loads, zooms and pans nothing: the consumer supplies the full-size picture

## Props

- `label`: string (required) -- the dialog's name, such as "Harbour at dawn, photo 3 of 12"
- `closeLabel`: string (required) -- the close button's text, such as "Close"
- `open`: boolean (default: false, bindable) -- the dialog is open. Web Components: the `open` attribute. Angular: `[(open)]`. Blazor: `@bind-Open`
- `previousLabel`: string (optional) -- a previous button with this text, and ArrowLeft (ArrowRight in right-to-left), call `onPrevious`
- `nextLabel`: string (optional) -- a next button with this text, and ArrowRight (ArrowLeft in right-to-left), call `onNext`
- `onPrevious`, `onNext`: callbacks (optional) -- show the previous or next picture by changing the children and `label`. Web Components and HTML: `previous` and `next` events. Angular: `previous` and `next` outputs. Blazor: `OnPrevious` and `OnNext`
- `children`: slot (required) -- the picture, such as an `<img alt>` or a `picture`
- `caption`: slot (optional) -- the caption, in a `<figcaption>`. Web Components: a child with the `caption` attribute. Angular: `[caption]`. Nunjucks: `captionHtml`
- `...restProps`: unknown -- additional attributes spread onto the `<dialog>`
- Closing (fixed): the close button and Escape close it and set `open` to false; a click outside does not, unless the consumer passes `closedby="any"`.

## Usage

Nunjucks params are described at the top of `macro.njk`. Load `components/lightbox-dialog/lightbox-dialog.js` and call `autoInit()`.

```njk
<button type="button" command="show-modal" commandfor="photo">
  <img src="harbour-thumbnail.jpg" alt="Harbour at dawn">
</button>
{% from "components/lightbox-dialog/macro.njk" import lightboxDialog %}
{{ lightboxDialog({
  id: "photo",
  label: "Harbour at dawn, photo 1 of 3",
  closeLabel: "Close",
  previousLabel: "Previous photo",
  nextLabel: "Next photo",
  html: '<img src="harbour.jpg" alt="Harbour at dawn">',
  captionHtml: "Boats moored in the harbour at dawn."
}) }}
```

## Keyboard

- Tab and Shift+Tab: move between the close, previous and next buttons; focus stays in the dialog
- Escape: close; focus returns to the element that opened it
- ArrowLeft and ArrowRight: the previous and next picture, swapped in right-to-left; Alt, Ctrl and Meta arrows are left to the browser
- Enter or Space on a button: close, previous or next
