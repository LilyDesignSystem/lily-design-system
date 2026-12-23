<script lang="ts">
  // Rendered from components/slug/index.md — regenerate with bin/generate-site-pages, do not edit.
  const intro: string = "<h1>Video Player</h1>\n<p>A video player is a video player with play-in-view behavior, custom controls, and IntersectionObserver support. Use it for editorial video content that should play when scrolled into view and pause when scrolled out.</p>\n<p><strong>Status:</strong> beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.</p>\n<p>This headless component uses a <code>&lt;figure&gt;</code> with <code>aria-label</code> wrapping a <code>&lt;video&gt;</code> element, providing optional play-in-view behavior via IntersectionObserver and support for custom control overlays.</p>\n";
  const usage: string = "<h2>Usage</h2>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;VideoPlayer\n  src=&quot;/videos/report.mp4&quot;\n  label=&quot;Interview with climate scientist&quot;\n  poster=&quot;/images/interview-poster.jpg&quot;\n  autoplay\n  muted\n&gt;\n  &lt;span slot=&quot;caption&quot;&gt;Dr. Smith discusses recent findings&lt;/span&gt;\n&lt;/VideoPlayer&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;VideoPlayer\n  src=&quot;/videos/surgery-overview.mp4&quot;\n  label=&quot;GP surgery virtual tour&quot;\n  poster=&quot;/images/surgery-poster.jpg&quot;\n  controls\n&gt;\n  &lt;span slot=&quot;caption&quot;&gt;Take a virtual tour of our new surgery&lt;/span&gt;\n&lt;/VideoPlayer&gt;\n</code></pre>\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;VideoPlayer\n  src=&quot;/videos/timelapse.mp4&quot;\n  label=&quot;Construction timelapse from January to March 2026&quot;\n  autoplay\n  muted\n  loop\n/&gt;\n</code></pre>\n";
  const rest: string = "<h2>Props</h2>\n<ul>\n<li><code>src</code>: string (required) -- video source URL</li>\n<li><code>label</code>: string (required) -- accessible label for the video</li>\n<li><code>poster</code>: string (optional) -- poster image URL</li>\n<li><code>autoplay</code>: boolean (default: false) -- auto-play when scrolled into view</li>\n<li><code>muted</code>: boolean (default: false) -- muted state</li>\n<li><code>loop</code>: boolean (default: false) -- loop playback</li>\n<li><code>controls</code>: boolean (default: true) -- show native controls</li>\n<li><code>caption</code>: slot (optional) -- video caption</li>\n<li><code>children</code>: slot (optional) -- custom controls overlay</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n<h2>Keyboard Interactions</h2>\n<ul>\n<li><code>Space</code> -- toggle play/pause when video is focused</li>\n<li>Native video keyboard controls are available when using native controls</li>\n</ul>\n<h2>ARIA</h2>\n<ul>\n<li><code>aria-label</code> on the <code>&lt;figure&gt;</code> -- describes the video content for screen readers</li>\n<li>Native <code>&lt;video&gt;</code> element provides built-in accessibility controls</li>\n</ul>\n<h2>When to Use</h2>\n<ul>\n<li>Use for editorial video content with play-in-view behavior</li>\n<li>Use when videos should auto-play silently as the user scrolls past them</li>\n<li>Use when custom control overlays are needed alongside or instead of native controls</li>\n</ul>\n<h2>When Not to Use</h2>\n<ul>\n<li>Do not use for scroll-driven video that advances frame by frame with scroll position</li>\n<li>Do not use for background ambient video -- use plain <code>&lt;video&gt;</code> element</li>\n<li>Do not use for audio-only content -- use an audio player</li>\n</ul>\n<h2>Headless</h2>\n<p>This component provides a <code>&lt;figure&gt;</code> with <code>aria-label</code> wrapping a <code>&lt;video&gt;</code> element, with zero visual styling. The consumer is responsible for all CSS including video sizing, aspect ratio, control overlay positioning, poster image display, responsive behavior, and any play/pause button styling.</p>\n<h2>Styles</h2>\n<p>The consumer provides all CSS styling. The component renders with a <code>.video-player</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n<h2>Testing</h2>\n<ul>\n<li>Verify the component renders a <code>&lt;figure&gt;</code> element with class <code>video-player</code></li>\n<li>Verify <code>aria-label</code> is applied to the <code>&lt;figure&gt;</code>, and the caption is a <code>&lt;figcaption&gt;</code></li>\n<li>Verify <code>&lt;video&gt;</code> element renders with correct <code>src</code> attribute</li>\n<li>Verify <code>poster</code> attribute is applied when provided</li>\n<li>Verify native controls are shown by default</li>\n<li>Verify <code>autoplay</code>, <code>muted</code>, and <code>loop</code> attributes are applied when set</li>\n<li>Verify play-in-view behavior: video plays when scrolled into view and pauses when scrolled out (when autoplay is true)</li>\n<li>Verify caption slot renders when provided</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n<h2>Advice</h2>\n<ul>\n<li><strong>Designers</strong>: Consider providing a clear poster image that communicates the video content. Ensure custom controls have sufficient contrast and touch target sizes. Plan for the video&#39;s aspect ratio across breakpoints.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop for screen reader users. When using autoplay, always set <code>muted</code> to comply with browser autoplay policies. Use IntersectionObserver with an appropriate threshold for play-in-view behavior.</li>\n</ul>\n<h2>Implementation Notes</h2>\n<ul>\n<li>Uses a <code>&lt;figure&gt;</code> wrapping a <code>&lt;video&gt;</code> element, with the caption as its <code>&lt;figcaption&gt;</code></li>\n<li>Optional play-in-view: auto-plays when scrolled into viewport, pauses when scrolled out</li>\n<li>Uses IntersectionObserver for visibility detection</li>\n<li>Supports custom control overlays via children slot</li>\n<li>Consumer can style control position and appearance</li>\n<li>Poster image displayed before playback</li>\n<li>Native <code>&lt;video&gt;</code> controls shown by default</li>\n<li>Consumer controls all visual presentation via CSS</li>\n<li>Inspired by Reuters Graphics Video component</li>\n</ul>\n<h2>Related components</h2>\n<ul>\n<li><code>image</code> — an image element with alt text</li>\n</ul>\n<h2>Known limitations</h2>\n<p>None known.</p>\n<h2>References</h2>\n<ul>\n<li>Reuters Graphics Video component</li>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver\">IntersectionObserver API</a></li>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/video\">HTML video element</a></li>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/Media/Autoplay_guide\">Autoplay guide for media</a></li>\n</ul>\n<hr>\n<p>Lily™ and Lily Design System™ are trademarks.</p>\n";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<figure class=\"video-player\" aria-label=\"Product tour\"><video class=\"video-player-element\" controls playsinline><track kind=\"captions\" srclang=\"en\" label=\"English\" /></video><figcaption class=\"video-player-caption\">A two-minute tour of the product.</figcaption></figure>";
  const svelteSource: string = "// In your Svelte component:\nimport VideoPlayer from \"lily-design-system-svelte-headless/components/VideoPlayer/VideoPlayer.svelte\";\n\n<VideoPlayer>\n  <!-- content -->\n</VideoPlayer>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import VideoPlayer from \"./VideoPlayer.svelte\";\n  let autoplay = $state(false);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={autoplay}\n  /> Play when half visible</label\n>\n<VideoPlayer\n  src=\"/media/animation-preview.webm\"\n  label=\"Animation preview\"\n  {autoplay}\n  muted\n>\n  {#snippet caption()}Big Buck Bunny preview{/snippet}\n</VideoPlayer>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Video Player — Lily Design System</title>
  <meta name="description" content="A video player is a video player with play-in-view behavior, custom controls, and IntersectionObserver support. Use it for editorial video content that should play when scrolled into view and pause when scrolled out." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/video-player/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: video-player</li>
      <li>PascalCase: VideoPlayer</li>
      <li>Description: a video player with play-in-view behavior, custom controls, and IntersectionObserver support</li>
      <li>Purpose: Plays a video with captions and controls, and can start only when in view.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;figure&gt; containing &lt;video&gt;</li>
      <li>CSS class: .video-player</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>aria-label</code> on the <code>&lt;figure&gt;</code> -- describes the video content for screen readers</li>
      <li>Native <code>&lt;video&gt;</code> element provides built-in accessibility controls</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li><code>Space</code> -- toggle play/pause when video is focused</li>
      <li>Native video keyboard controls when using native controls</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>src</code>: string (required) -- video source URL</li>
      <li><code>label</code>: string (required) -- accessible label for the video</li>
      <li><code>poster</code>: string (optional) -- poster image URL</li>
      <li><code>autoplay</code>: boolean (default: false) -- auto-play when scrolled into view</li>
      <li><code>muted</code>: boolean (default: false) -- muted state</li>
      <li><code>loop</code>: boolean (default: false) -- loop playback</li>
      <li><code>controls</code>: boolean (default: true) -- show native controls</li>
      <li><code>caption</code>: slot (optional) -- video caption</li>
      <li><code>children</code>: slot (optional) -- custom controls overlay</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
