# VideoPlayer

A `<video>` player rendered inside a `<figure>`. Supports auto-play-on-scroll via `IntersectionObserver`: when `autoplay` is true, playback starts when at least half of the video is visible and pauses below that threshold. A new source gets a fresh visibility check. Native browser controls show by default; consumers can pass custom controls overlay content via children.

## Props

- `className`: string (optional) — CSS class appended to `video-player`
- `src`: string (required) — video source URL
- `label`: string (required) — accessible label for the video (`aria-label` on the figure)
- `poster`: string (optional) — poster image URL
- `autoplay`: boolean (default `false`) — request playback when at least half visible
- `muted`: boolean (default `false`)
- `loop`: boolean (default `false`)
- `controls`: boolean (default `true`) — show native browser controls
- `caption`: ReactNode (optional) — caption rendered inside `<figcaption>`
- `children`: ReactNode (optional) — custom controls overlay rendered in `.video-player-controls`
- `...restProps`: unknown — additional attributes spread onto the `<figure>`

## Usage

```tsx
<VideoPlayer
  src="/demo.mp4"
  label="Product demo"
  poster="/demo-poster.jpg"
  autoplay
  muted
  caption="Walkthrough of the new dashboard"
/>
```

For autoplay-on-scroll, pair `autoplay` with `muted` because most browsers block autoplay of unmuted media.

## References

- HTML video element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video
- IntersectionObserver API: https://developer.mozilla.org/en-US/docs/Web/API/Intersection_Observer_API
