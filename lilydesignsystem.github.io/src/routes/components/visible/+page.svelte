<script lang="ts">
  const intro: string = "<h1>Visible</h1>\n\n<p>An IntersectionObserver wrapper that exposes element visibility state, enabling lazy loading, scroll-triggered animations, and viewport-based analytics.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element that wraps content and passes a visibility boolean to its children via a render prop or slot.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Visible once threshold={0.5}&gt;\n  {(isVisible) =&gt; isVisible\n    ? &lt;img src=\"photo.jpg\" alt=\"Lazy loaded photo\" /&gt;\n    : &lt;div class=\"placeholder\" /&gt;\n  }\n&lt;/Visible&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Visible threshold={0.1}&gt;\n  {(isVisible) =&gt; (\n    &lt;section class={isVisible ? \"animate-in\" : \"hidden\"}&gt;\n      &lt;h2&gt;Welcome&lt;/h2&gt;\n      &lt;p&gt;This section animates when scrolled into view.&lt;/p&gt;\n    &lt;/section&gt;\n  )}\n&lt;/Visible&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Visible once&gt;\n  {(isVisible) =&gt; isVisible\n    ? &lt;iframe src=\"https://example.com/embed\" title=\"Embedded content\" /&gt;\n    : &lt;div class=\"loading-placeholder\"&gt;Loading...&lt;/div&gt;\n  }\n&lt;/Visible&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- receives visibility boolean (e.g., <code>children(visible)</code>)</li>\n<li><code>once</code>: boolean (default: false) -- if true, stops observing after first visibility</li>\n<li><code>threshold</code>: number (default: 0) -- IntersectionObserver threshold (0-1)</li>\n<li><code>rootMargin</code>: string (default: \"0px\") -- IntersectionObserver root margin</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>None -- presentational wrapper; interactive children handle their own keyboard interactions</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li>None -- presentational wrapper with no semantic role</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for lazy loading content such as images, iframes, or heavy components</li>\n<li>Use to trigger animations when content scrolls into the viewport</li>\n<li>Use for viewport-based analytics tracking (e.g., measuring whether content was seen)</li>\n<li>Use with <code>once</code> mode when content only needs to load once and stay rendered</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for scrollytelling -- use Scroller</li>\n<li>Do not use when content must always render -- just render it directly</li>\n<li>Do not use for complex scroll-linked animations that need scroll position -- use a scroll event listener</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> wrapper that uses IntersectionObserver to track visibility, with zero visual styling. The consumer is responsible for all CSS including placeholder styling, transition animations, and layout of conditionally rendered content.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.visible</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>visible</code></li>\n<li>Verify IntersectionObserver is created with correct threshold and rootMargin</li>\n<li>Verify visibility boolean is passed to children slot</li>\n<li>Verify <code>once</code> mode disconnects observer after first intersection</li>\n<li>Verify observer is cleaned up on component unmount</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Plan placeholder states for content that loads lazily. Ensure loading states communicate to users that content is forthcoming. Consider skeleton placeholders for better perceived performance.</li>\n<li><strong>Developers</strong>: Always provide meaningful alt text or labels for lazily loaded content. Use <code>once</code> mode for content that should stay rendered after first load. Choose appropriate threshold values -- 0 triggers on first pixel visible, 1 requires full visibility.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element as an observation target for IntersectionObserver</li>\n<li>Passes a visibility boolean to the children slot/render prop</li>\n<li><code>once</code> mode disconnects the observer after the first intersection</li>\n<li>Supports configurable <code>threshold</code> and <code>rootMargin</code> for IntersectionObserver</li>\n<li>Consumer uses the visibility state to conditionally render or style content</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>scroller-base</code> — see components.tsv</li>\n<li><code>scroller</code> — see components.tsv</li>\n<li><code>video-player</code> — see components.tsv</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li><a href=\"https://github.com/reuters-graphics/graphics-components\">Reuters Graphics Visible component</a></li>\n<li><a href=\"https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver\">IntersectionObserver API (MDN)</a></li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"visible\" aria-label=\"an IntersectionObserver wrapper that exposes element visibility state\">Visible</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Visible from \"lily-design-system-svelte-headless/components/Visible/Visible.svelte\";\n\n<Visible>\n  <!-- content -->\n</Visible>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import Visible from \"./Visible.svelte\";\n  let once = $state(false);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={once}\n  /> Remember the first view</label\n>\n<Visible\n  {once}\n  threshold={0.5}\n  data-testid=\"preview\"\n>\n  {#snippet children(visible)}<p>\n      {visible ? \"Preview in view\" : \"Waiting for the preview\"}\n    </p>{/snippet}\n</Visible>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Visible — Lily Design System</title>
  <meta name="description" content="An IntersectionObserver wrapper that exposes element visibility state, enabling lazy loading, scroll-triggered animations, and viewport-based analytics." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/visible/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: visible</li>
      <li>PascalCase: Visible</li>
      <li>Description: an IntersectionObserver wrapper that exposes element visibility state</li>
      <li>Purpose: Tells other components when an element is on screen, for lazy loading and scroll effects.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .visible</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li>None -- presentational wrapper</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>None</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- receives visibility boolean (e.g., <code>children(visible)</code>)</li>
      <li><code>once</code>: boolean (default: false) -- if true, stops observing after first visibility</li>
      <li><code>threshold</code>: number (default: 0) -- IntersectionObserver threshold (0-1)</li>
      <li><code>rootMargin</code>: string (default: "0px") -- IntersectionObserver root margin</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
