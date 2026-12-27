<script lang="ts">
  const intro: string = "<h1>ScrollerVideo</h1>\n\n<p>A video-driven scrollytelling component with frame-by-frame scrubbing. The video playback position maps to scroll position, allowing the user to scrub through a video by scrolling while foreground step content overlays the video.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with an <code>aria-label</code> and a muted video element whose playback is driven entirely by scroll position.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ScrollerVideo\n  src=\"/videos/climate-story.mp4\"\n  label=\"Rising sea levels\"\n  alt=\"Animation showing coastal flooding progression from 2020 to 2050\"\n  bind:progress\n&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Current sea levels&lt;/p&gt;&lt;/div&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Projected 2030 levels&lt;/p&gt;&lt;/div&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Projected 2050 levels&lt;/p&gt;&lt;/div&gt;\n&lt;/ScrollerVideo&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ScrollerVideo\n  src=\"/videos/cell-division.mp4\"\n  label=\"Cell division process\"\n  alt=\"Microscope footage showing the stages of mitosis\"\n  bind:index\n  bind:progress\n&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Prophase: chromosomes condense.&lt;/p&gt;&lt;/div&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Metaphase: chromosomes align.&lt;/p&gt;&lt;/div&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Anaphase: chromosomes separate.&lt;/p&gt;&lt;/div&gt;\n  &lt;div class=\"step\"&gt;&lt;p&gt;Telophase: cell divides.&lt;/p&gt;&lt;/div&gt;\n&lt;/ScrollerVideo&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>src</code>: string (required) -- video source URL</li>\n<li><code>children</code>: slot (required) -- foreground step content overlaid on video</li>\n<li><code>offset</code>: number (default: 0.5) -- viewport offset where step triggers</li>\n<li><code>index</code>: number (bindable, default: 0) -- current active step index</li>\n<li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>\n<li><code>label</code>: string (required) -- accessible label describing the video story</li>\n<li><code>alt</code>: string (required) -- text alternative describing the video content</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Standard scroll behavior drives video position</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> on container describing the video story</li>\n<li><code>role=\"img\"</code> with <code>aria-roledescription=\"scrollable video\"</code> on video area</li>\n<li><code>alt</code> text provides a text alternative for non-visual access</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for scroll-driven video narratives where the video illustrates a progression</li>\n<li>Use when a video should advance frame-by-frame in sync with the reader's scroll position</li>\n<li>Use for data journalism, educational content, or storytelling with video evidence</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for standard video playback -- use a video player instead</li>\n<li>Do not use when video is supplementary rather than central to the narrative</li>\n<li>Do not use for short clips that are better served by autoplay or click-to-play</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> element with scroll-driven video playback and foreground step composition, with zero visual styling. The consumer is responsible for all CSS including video sizing, foreground overlay positioning, step spacing, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.scroller-video</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>scroller-video</code></li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify <code>alt</code> text is provided for non-visual access</li>\n<li>Verify video is muted</li>\n<li>Verify video playback position maps to scroll position</li>\n<li>Verify index updates as steps scroll into view</li>\n<li>Verify progress updates as the user scrolls</li>\n<li>Verify <code>role=\"img\"</code> and <code>aria-roledescription=\"scrollable video\"</code> are on the video area</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Choose videos that communicate a clear progression. Ensure foreground text is readable over the video at every frame. Consider providing a static fallback image for users who prefer reduced motion.</li>\n<li><strong>Developers</strong>: Always provide both <code>label</code> and <code>alt</code> props for accessibility. The <code>alt</code> text should describe the overall video content, not individual frames. Test with WebCodecs API support and the currentTime fallback. Ensure the video file is optimized for scrubbing (short GOP length).</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with class <code>scroller-video</code></li>\n<li>Video playback position maps to scroll position</li>\n<li>Video scrubs frame-by-frame as user scrolls</li>\n<li>Can use WebCodecs API for smooth frame extraction where supported</li>\n<li>Falls back to standard video currentTime seeking</li>\n<li>Video is muted (scroll-driven, not time-driven)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>scroller</code> — see components.tsv</li>\n<li><code>scroller-base</code> — see components.tsv</li>\n<li><code>video-player</code> — see components.tsv</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Reuters Graphics ScrollerVideo</li>\n<li>WebCodecs API: https://developer.mozilla.org/en-US/docs/Web/API/WebCodecs_API</li>\n<li>ScrollerBase component: ../scroller-base/index.md</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"scroller-video\" role=\"group\" aria-label=\"a video-driven scrollytelling component with frame-by-frame scrubbing\">ScrollerVideo</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ScrollerVideo from \"lily-design-system-svelte-headless/components/ScrollerVideo/ScrollerVideo.svelte\";\n\n<ScrollerVideo>\n  <!-- content -->\n</ScrollerVideo>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ScrollerVideo from \"./ScrollerVideo.svelte\";\n  let progress = $state(0);\n<\/script>\n\n<ScrollerVideo\n  label=\"Animation timeline\"\n  src=\"/media/animation-preview.webm\"\n  alt=\"A rabbit wakes up and steps out into a meadow.\"\n  onProgressChange={(value) => (progress = value)}\n>\n  <section>The rabbit wakes up.</section>\n  <section>The rabbit explores the meadow.</section>\n</ScrollerVideo>\n<progress\n  max=\"1\"\n  value={progress}\n  aria-label=\"Scene progress\"\n></progress>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>ScrollerVideo — Lily Design System</title>
  <meta name="description" content="A video-driven scrollytelling component with frame-by-frame scrubbing. The video playback position maps to scroll position, allowing the user to scrub through a video by scrolling while foreground ..." />
</svelte:head>

<article class="component-page component-page-intro prose" style="max-width: 64rem; margin: 0 auto; padding: 0.5rem 1rem 1rem;">
  {@html intro}
</article>

<!-- BEGIN auto-generated component example -->
<section class="component-example" aria-labelledby="example-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="example-heading">Example</h2>
  <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html demoHtml}</div>
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show demo markup</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{demoHtml}</code></pre>
  </details>
  {#each variants as variant (variant.title)}
    <h3 style="margin-top: 1.5rem;">{variant.title}</h3>
    <div class="component-example-rendered" style="padding: 1rem; border: 1px solid #d8dde0; border-radius: 0.5rem; background: #ffffff;">{@html variant.html}</div>
    <details style="margin-top: 0.5rem;">
      <summary style="cursor: pointer; font-weight: 600;">Show markup</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{variant.html}</code></pre>
    </details>
  {/each}
  {#if usageCode}
    <details style="margin-top: 1.5rem;" open>
      <summary style="cursor: pointer; font-weight: 600;">Usage example</summary>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{usageCode}</code></pre>
    </details>
  {/if}
  <details style="margin-top: 1rem;">
    <summary style="cursor: pointer; font-weight: 600;">Show Svelte source</summary>
    <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
    <pre tabindex="0" style="overflow-x: auto; padding: 1rem; color: #212b32; background: #f0f4f5; border-radius: 0.5rem;"><code>{svelteSource}</code></pre>
  </details>
</section>
<!-- END auto-generated component example -->

{#if usage}
<article class="component-page component-page-usage prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html usage}
</article>
{/if}

<article class="component-page prose" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  {@html rest}
</article>

<!-- BEGIN generated: canonical contract (bin/generate-api-docs) -->
<section class="component-contract prose" aria-labelledby="contract-heading" style="max-width: 64rem; margin: 0 auto; padding: 0 1rem 2rem;">
  <h2 id="contract-heading">Canonical contract</h2>
  <p>
    Generated from this component's
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/scroller-video/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: scroller-video</li>
      <li>PascalCase: ScrollerVideo</li>
      <li>Description: a video-driven scrollytelling component with frame-by-frame scrubbing</li>
      <li>Purpose: Plays a video forward and back as the reader scrolls.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .scroller-video</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> on container, because a plain <code>&lt;div&gt;</code> cannot be named</li>
      <li><code>role="img"</code> with an optional localized <code>aria-roledescription</code> on the video area</li>
      <li><code>alt</code> text for non-visual access</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Standard scroll behavior drives video position</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>src</code>: string (required) -- video source URL</li>
      <li><code>children</code>: slot (required) -- foreground step content overlaid on video</li>
      <li><code>offset</code>: number (default: 0.5) -- viewport offset where step triggers</li>
      <li><code>index</code>: number (bindable, default: 0) -- current active step index</li>
      <li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>
      <li><code>label</code>: string (required) -- accessible label describing the video story</li>
      <li><code>alt</code>: string (required) -- text alternative describing the video content</li>
      <li><code>preload</code> accepts <code>auto</code> (default), <code>metadata</code> or <code>none</code> on the video</li>
      <li><code>aria-roledescription</code> optionally describes the image role in the page language</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
