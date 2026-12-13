# VideoPlayer

A `<video>` player with play-in-view behavior, custom controls, and IntersectionObserver support. Renders a `<figure>` with a real `<video>` child. When `autoplay` is set, the video plays when scrolled into the viewport and pauses when scrolled out (IntersectionObserver, threshold 0.5) — no native `autoplay` attribute is used, since the play-in-view behaviour must also pause on scroll-out.

DEVIATION FLAG: this catalog's own root AGENTS.md documents the HTML tag as "`<div>` containing `<video>`" (matching the plain-HTML sibling catalog), but the Svelte AND React canonical implementations both render a `<figure>` (with an optional `<figcaption>` for the caption) — the more specific, semantically correct choice per AGENTS/headless.md, and the majority of the cross-checked reference implementations. This port follows `<figure>`.

`caption` is a "slot" per the canonical contract; since this catalog is light-DOM only (no shadow root), a slotted child is marked `slot="caption"` (same convention as feature-photo.ts). Any other, unslotted children are treated as a custom controls overlay, matching the framework ports' `children` prop.

- Element: `<lily-video-player>`

## Usage

From the Storybook story, `components/video-player.stories.ts`.

```html
<lily-video-player
  src="/videos/report.mp4"
  label="Interview with climate scientist"
  poster="/images/interview-poster.jpg"
  ><span slot="caption">Dr. Smith discusses recent findings</span></lily-video-player
>
```

## Attributes

- `src` — REQUIRED. Video source URL.
- `label` — REQUIRED. Accessible label for the video, via aria-label.
- `poster` — optional.
- `autoplay` — presence-based boolean; play-in-view via IntersectionObserver.
- `muted`, `loop` — presence-based booleans.
- `controls` — "true" | "false", default true (absent = true; matches Dialog's `modal` idiom in this catalog).

## References

- `components/video-player/index.md` (canonical contract)
- AGENTS/headless.md ("VideoPlayer.autoplay" named as a component-owned behaviour)
