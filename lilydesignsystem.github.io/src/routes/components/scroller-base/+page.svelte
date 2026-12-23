<script lang="ts">
  const intro: string = "<h1>ScrollerBase</h1>\n\n<p>A low-level scroll position tracking primitive for scrollytelling. ScrollerBase uses IntersectionObserver to track which step is currently active and exposes bindable index and progress values that consumers use to drive visual changes.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with an <code>aria-label</code> to create a labeled scrollable region for scrollytelling content.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ScrollerBase offset={0.5} bind:index bind:progress&gt;\n  &lt;div class=\"step\"&gt;Step 1 content&lt;/div&gt;\n  &lt;div class=\"step\"&gt;Step 2 content&lt;/div&gt;\n  &lt;div class=\"step\"&gt;Step 3 content&lt;/div&gt;\n&lt;/ScrollerBase&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ScrollerBase offset={0.3} bind:index&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;h2&gt;Introduction&lt;/h2&gt;\n    &lt;p&gt;The story begins here.&lt;/p&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;h2&gt;Development&lt;/h2&gt;\n    &lt;p&gt;The plot thickens.&lt;/p&gt;\n  &lt;/div&gt;\n&lt;/ScrollerBase&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- scrollable content</li>\n<li><code>offset</code>: number (default: 0.5) -- viewport offset (0-1) where step triggers (0=top, 0.5=center, 1=bottom)</li>\n<li><code>index</code>: number (bindable, default: 0) -- current active step index</li>\n<li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Standard scroll behavior</li>\n<li>Tab navigates between focusable step content</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> for the scrollable region</li>\n<li>Steps should have appropriate roles as needed by the consumer</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use as the foundation for custom scrollytelling implementations</li>\n<li>Use when you need fine-grained control over scroll-driven interactions</li>\n<li>Use when building a custom scrollytelling layout that does not fit the Scroller foreground/background pattern</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use directly when you need the full scrollytelling experience with background/foreground composition -- use Scroller instead</li>\n<li>Do not use for simple scroll-triggered animations -- use IntersectionObserver directly or a simpler approach</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> element with IntersectionObserver-based scroll tracking, with zero visual styling. The consumer is responsible for all CSS including step layout, spacing, scroll snap, and any visual indicators of the current step.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.scroller-base</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>scroller-base</code></li>\n<li>Verify <code>aria-label</code> is applied</li>\n<li>Verify child steps are rendered correctly</li>\n<li>Verify index updates as steps enter the viewport offset</li>\n<li>Verify progress updates as the user scrolls</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Plan step content with clear visual transitions in mind. Each step should represent a meaningful narrative beat. Consider how the viewport offset affects the reading experience.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>aria-label</code> for the scrollable region. Use the bindable <code>index</code> and <code>progress</code> values to drive visual changes in sibling or parent components. Choose an appropriate <code>offset</code> value based on content type -- 0.5 (center) works well for most cases.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with class <code>scroller-base</code></li>\n<li>Tracks scroll position using IntersectionObserver</li>\n<li>Exposes current step index and overall progress as bindable values</li>\n<li>Steps are child elements; each child becomes a scrollytelling step</li>\n<li>Consumer uses index/progress to drive visual changes</li>\n<li>Offset controls where in the viewport a step triggers (0=top, 0.5=center, 1=bottom)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>scroller</code> — see components.tsv</li>\n<li><code>scroller-video</code> — see components.tsv</li>\n<li><code>visible</code> — see components.tsv</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Reuters Graphics ScrollerBase</li>\n<li>IntersectionObserver API: https://developer.mozilla.org/en-US/docs/Web/API/IntersectionObserver</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"scroller-base\" role=\"group\" aria-label=\"a low-level scroll position tracking primitive for scrollytelling\">ScrollerBase</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ScrollerBase from \"lily-design-system-svelte-headless/components/ScrollerBase/ScrollerBase.svelte\";\n\n<ScrollerBase>\n  <!-- content -->\n</ScrollerBase>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ScrollerBase from \"./ScrollerBase.svelte\";\n  let intro = $state(true);\n  let active = $state(0);\n  let progress = $state(0);\n<\/script>\n\n<label\n  ><input\n    type=\"checkbox\"\n    bind:checked={intro}\n  /> Include introduction</label\n>\n<ScrollerBase\n  label=\"Walking route\"\n  onIndexChange={(index) => (active = index)}\n  onProgressChange={(value) => (progress = value)}\n>\n  {#if intro}<section>Start at the station</section>{/if}\n  <section>Cross the footbridge</section>\n  <section>Follow the canal</section>\n</ScrollerBase>\n<p>Step {active + 1}</p>\n<progress\n  max=\"1\"\n  value={progress}\n  aria-label=\"Route progress\"\n></progress>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>ScrollerBase — Lily Design System</title>
  <meta name="description" content="A low-level scroll position tracking primitive for scrollytelling. ScrollerBase uses IntersectionObserver to track which step is currently active and exposes bindable index and progress values that..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/scroller-base/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: scroller-base</li>
      <li>PascalCase: ScrollerBase</li>
      <li>Description: a low-level scroll position tracking primitive for scrollytelling</li>
      <li>Purpose: Tracks scroll position for scrollytelling, so other components can react.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .scroller-base</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> for the scrollable region, because a plain <code>&lt;div&gt;</code> cannot be named</li>
      <li>Steps should have appropriate roles</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Standard scroll behavior</li>
      <li>Tab navigates between focusable step content</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>children</code>: slot (required) -- scrollable content</li>
      <li><code>offset</code>: number (default: 0.5) -- viewport offset (0-1) where step triggers (0=top, 0.5=center, 1=bottom)</li>
      <li><code>index</code>: number (bindable, default: 0) -- current active step index</li>
      <li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
