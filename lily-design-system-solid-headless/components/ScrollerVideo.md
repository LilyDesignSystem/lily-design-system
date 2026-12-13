# ScrollerVideo

A scrollytelling component where the user's scroll position drives the playback time of a muted `<video>`. As the user scrolls down through the scroller, currentTime advances proportionally; scrolling back up reverses it. Foreground children scroll over the sticky video the same way Scroller works.

Why muted: scroll-driven scrubbing produces erratic timing that conflicts with the user expectation of audio. The `<video>` is also preload=auto so frames are seekable as soon as the user reaches the scroller; consumers who care about bandwidth can override via restProps.

## Props

- `class` — string, optional. CSS class name.
- `src` — string, required. Video source URL.
- `label` — string, required. Accessible label for the video story.
- `alt` — string, required. Text alternative describing the video content.
- `offset` — number, default 0.5. Step trigger position in the viewport.
- `onIndexChange` — callback, optional.
- `onProgressChange` — callback, optional. Receives 0..1 and is also used internally to drive video.currentTime.
- `children` — JSX.Element, required. Foreground step content overlaid on video.
- `...restProps` — additional HTML attributes spread onto the wrapper.

## Accessibility

- aria-label on the wrapper
- role="img" + aria-roledescription="scrollable video" + alt on the video
