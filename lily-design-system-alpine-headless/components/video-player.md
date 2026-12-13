# VideoPlayer

A video player with play-in-view behavior, custom controls, and IntersectionObserver support.

- HTML tag: `<figure>`
- CSS class: `video-player`

## Markup

The markup to copy, as the package ships it.

```html
<figure
  class="video-player"
  aria-label=""
>
  <video
    class="video-player-element"
    src=""
    controls
    playsinline
  ></video>
  <figcaption class="video-player-caption">
    <!-- Consumer provides caption -->
  </figcaption>
</figure>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
