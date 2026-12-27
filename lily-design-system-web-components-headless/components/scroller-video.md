# ScrollerVideo

A video-driven scrollytelling component: a muted `<video>` whose currentTime advances proportionally to scroll progress, with foreground step children scrolling over it. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Same locally-duplicated step-tracking primitive as Scroller/ScrollerBase (see scroller.ts's header comment for why it is not composed via a nested custom element instance).

- Element: `<lily-scroller-video>`

## Usage

From the Storybook story, `components/scroller-video.stories.ts`.

```html
<lily-scroller-video
  src="/media/harbour-timelapse.mp4"
  label="Our story in video"
  alt="A time-lapse of the harbour at dawn"
  offset="0.5"
  preload="none"
  role-description="scrollable video"
  ><div>Step 1</div>
  <div>Step 2</div>
  <div>Step 3</div></lily-scroller-video
>
```

## Attributes

- `src` — REQUIRED. Video source URL.
- `label` — REQUIRED. Accessible label describing the video story, via aria-label.
- `alt` — REQUIRED. Text alternative describing the video content.
- `offset` — number (default 0.5). Viewport offset (0-1) where a step triggers.

The video is always muted (scroll-driven, not time-driven) and marked playsinline. Use `preload` to change the default of `auto` and `role-description` to describe the image role in your language.

## References

- `components/scroller-video/index.md` (canonical contract)
- Reuters Graphics ScrollerVideo
- WebCodecs API
