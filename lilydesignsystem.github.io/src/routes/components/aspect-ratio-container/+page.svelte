<script lang="ts">
  const intro: string = "<h1>Aspect Ratio Container</h1>\n\n<p>An aspect ratio component is a layout utility that constrains its content to a specific width-to-height ratio. It ensures that images, videos, maps, and other embedded content maintain consistent proportions regardless of the container size. Common aspect ratios include 16:9 (widescreen video), 4:3 (traditional display), 1:1 (square, often for avatars or thumbnails), and 21:9 (ultrawide).</p>\n\n<p>This component sets the CSS <code>aspect-ratio</code> property on a wrapper <code>&lt;div&gt;</code> element via an inline style, allowing consumers to control sizing through their own stylesheets while the component guarantees the proportional constraint.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Widescreen video container:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AspectRatioContainer ratio={16/9}&gt;\n  &lt;video src=\"video.mp4\" controls&gt;&lt;/video&gt;\n&lt;/AspectRatioContainer&gt;</code></pre>\n\n<p>Square avatar container:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AspectRatioContainer ratio={1}&gt;\n  &lt;img src=\"avatar.jpg\" alt=\"User avatar\" style=\"object-fit: cover; width: 100%; height: 100%;\" /&gt;\n&lt;/AspectRatioContainer&gt;</code></pre>\n\n<p>Embedded map with a 4:3 ratio:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;AspectRatioContainer ratio={4/3}&gt;\n  &lt;iframe src=\"https://maps.example.com/embed?q=London\" title=\"Map of London\"&gt;&lt;/iframe&gt;\n&lt;/AspectRatioContainer&gt;</code></pre>\n\n<p>Thumbnail grid with consistent proportions:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;div class=\"thumbnail-grid\"&gt;\n  &lt;AspectRatioContainer ratio={3/2}&gt;\n    &lt;Image src=\"photo-1.jpg\" alt=\"Beach at sunrise\" /&gt;\n  &lt;/AspectRatioContainer&gt;\n  &lt;AspectRatioContainer ratio={3/2}&gt;\n    &lt;Image src=\"photo-2.jpg\" alt=\"Mountain landscape\" /&gt;\n  &lt;/AspectRatioContainer&gt;\n  &lt;AspectRatioContainer ratio={3/2}&gt;\n    &lt;Image src=\"photo-3.jpg\" alt=\"City skyline at night\" /&gt;\n  &lt;/AspectRatioContainer&gt;\n&lt;/div&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>ratio</code>: number (default: 1) -- aspect ratio as width/height</li>\n<li><code>children</code>: slot (required) -- content to display within the container</li>\n<li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;div&gt;</code> element</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- this component is a passive layout container</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>None -- transparent layout container; content within maintains its own accessibility semantics</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for constraining images, videos, maps, or embedded content to a consistent aspect ratio regardless of viewport size.</li>\n<li>Use when you need responsive media containers that maintain proportional dimensions, such as 16:9 for video or 1:1 for avatars.</li>\n<li>Use for thumbnail grids where all items must have uniform dimensions.</li>\n<li>Use for embedded maps, iframes, or third-party widgets that need a fixed proportion.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for text-only content where natural height should determine the layout.</li>\n<li>Do not use when native image sizing is sufficient -- use Image with intrinsic dimensions instead.</li>\n<li>Do not use for flexible containers that should adapt height to their content.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> wrapper with the CSS <code>aspect-ratio</code> property set via inline style and a <code>data-aspect-ratio</code> attribute for consumer selectors, with zero visual styling. The consumer is responsible for all CSS including overflow behavior, border radius, background, and how child content fills or fits within the container.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.aspect-ratio-container</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>aspect-ratio-container</code></li>\n<li>Verify keyboard interactions work correctly</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Choose standard aspect ratios (16:9, 4:3, 1:1, 21:9) for consistency across the interface. Ensure fallback behavior for content that cannot fill the container.</li>\n<li><strong>Developers</strong>: Use <code>ratio={16/9}</code> as a JavaScript expression rather than a string. Ensure child content uses <code>object-fit</code> or similar CSS to handle how it fills the container.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Pure layout utility -- no ARIA role needed</li>\n<li>Uses inline <code>aspect-ratio</code> CSS property</li>\n<li><code>data-aspect-ratio</code> attribute exposed for consumer CSS selectors</li>\n<li>Ratio prop is a number (width/height), e.g., <code>16/9</code> evaluates to <code>1.777...</code></li>\n<li>Content is provided through child elements</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>container</code> — a generic block-level content container</li>\n<li><code>image</code> — an image element with alt text</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div\">MDN div element</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"aspect-ratio-container\" style=\"aspect-ratio:16/9;background:#e5e7eb;display:flex;align-items:center;justify-content:center;\">16:9</div>";
  const svelteSource: string = "// In your Svelte component:\nimport AspectRatioContainer from \"lily-design-system-svelte-headless/components/AspectRatioContainer/AspectRatioContainer.svelte\";\n\n<AspectRatioContainer>\n  <!-- content -->\n</AspectRatioContainer>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import AspectRatioContainer from \"./AspectRatioContainer.svelte\";\n  let ratio = $state(2);\n<\/script>\n\n<button\n  type=\"button\"\n  onclick={() => (ratio = 1)}>Square</button\n>\n<AspectRatioContainer {ratio}>\n  <p>Preview</p>\n</AspectRatioContainer>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Aspect Ratio Container — Lily Design System</title>
  <meta name="description" content="An aspect ratio component is a layout utility that constrains its content to a specific width-to-height ratio. It ensures that images, videos, maps, and other embedded content maintain consistent p..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/aspect-ratio-container/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: aspect-ratio-container</li>
      <li>PascalCase: AspectRatioContainer</li>
      <li>Description: a container that maintains a fixed aspect ratio</li>
      <li>Purpose: Reserves a box of fixed proportions for an image, video or map, so the page does not jump as it loads.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .aspect-ratio-container</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>None -- transparent layout container; content within maintains its own accessibility semantics</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None -- this component is a passive layout container</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>ratio</code>: number (default: 1) -- aspect ratio as width/height</li>
      <li><code>children</code>: slot (required) -- content to display within the container</li>
      <li><code>...restProps</code>: Any additional HTML attributes passed to the <code>&lt;div&gt;</code> element</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
