# VideoPlayer

A `<video>` player rendered inside a `<figure>`. Supports auto-play-on-scroll via IntersectionObserver: when `autoplay` is true, the video plays when scrolled into the viewport and pauses when scrolled out. Native browser controls show by default; consumers can pass custom controls overlay content via children. The required `label` becomes the figure's aria-label so screen readers announce the video story.

## Props

- `class` — string, optional. CSS class name.
- `src` — string, required. Video source URL.
- `label` — string, required. Accessible label for the video.
- `poster` — string, optional. Poster image URL.
- `autoplay` — boolean, default false. Auto-play when scrolled into view.
- `muted` — boolean, default false.
- `loop` — boolean, default false.
- `controls` — boolean, default true. Show native browser controls.
- `caption` — JSX.Element, optional. Caption rendered inside `<figcaption>`.
- `children` — JSX.Element, optional. Custom controls overlay.
- `...restProps` — additional HTML attributes spread onto the `<figure>`.

## Accessibility

- aria-label on the figure
- Native `<video controls>` exposes pause/play/seek to assistive tech
