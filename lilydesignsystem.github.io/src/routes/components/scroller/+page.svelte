<script lang="ts">
  const intro: string = "<h1>Scroller</h1>\n\n<p>A scrollytelling container with step-based foreground and background composition. The background content sticks in the viewport while foreground steps scroll over it, with the current step index driving background content changes.</p>\n\n<p>This headless component uses a <code>&lt;div&gt;</code> element with an optional <code>aria-label</code> to create a scrollytelling region with separate background and foreground slots.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Scroller label=\"Climate change data story\" bind:index&gt;\n  &lt;div slot=\"background\"&gt;\n    &lt;!-- Changes based on index --&gt;\n    &lt;img src=\"chart-{index}.png\" alt=\"Chart showing step {index}\" /&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;p&gt;In 2020, temperatures rose significantly.&lt;/p&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;p&gt;By 2025, the trend accelerated.&lt;/p&gt;\n  &lt;/div&gt;\n&lt;/Scroller&gt;</code></pre>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;Scroller label=\"How a vaccine works\" bind:index bind:progress&gt;\n  &lt;div slot=\"background\"&gt;\n    &lt;Animation frame={index} progress={progress} /&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;p&gt;The vaccine enters the body.&lt;/p&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;p&gt;It triggers an immune response.&lt;/p&gt;\n  &lt;/div&gt;\n  &lt;div class=\"step\"&gt;\n    &lt;p&gt;Antibodies are produced.&lt;/p&gt;\n  &lt;/div&gt;\n&lt;/Scroller&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>children</code>: slot (required) -- foreground step content</li>\n<li><code>background</code>: slot (required) -- sticky background content that changes with steps</li>\n<li><code>offset</code>: number (default: 0.5) -- viewport offset where step triggers</li>\n<li><code>index</code>: number (bindable, default: 0) -- current active step index</li>\n<li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>\n<li><code>label</code>: string (optional) -- accessible label for the scroller region</li>\n<li><code>...restProps</code>: Any additional HTML attributes</li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<ul>\n<li>Standard scroll behavior</li>\n<li>Tab navigates focusable content within steps</li>\n</ul>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>aria-label</code> on container when <code>label</code> prop is provided</li>\n<li><code>aria-live=\"polite\"</code> on background for screen reader updates when content changes</li>\n</ul>\n\n<h2>Composition</h2>\n\n<ul>\n<li>Uses ScrollerBase internally as the scroll-tracking primitive</li>\n<li>Background slot receives the current index and progress for content switching</li>\n<li>Foreground children are passed through to ScrollerBase as steps</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use for data-driven storytelling where visuals change as the reader scrolls</li>\n<li>Use when presenting a narrative with a fixed visual that evolves alongside explanatory text</li>\n<li>Use for interactive articles, data journalism, and educational content</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use for simple reveal animations -- use a simpler scroll-triggered approach</li>\n<li>Do not use when content does not benefit from scroll-driven narrative</li>\n<li>Do not use for video-driven stories -- use ScrollerVideo instead</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>This component provides a <code>&lt;div&gt;</code> element with foreground/background composition and scroll tracking, with zero visual styling. The consumer is responsible for all CSS including background stickiness, foreground overlay positioning, step spacing, and responsive layout.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.scroller</code> class for targeting. No default styles are included -- this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>scroller</code></li>\n<li>Verify <code>aria-label</code> is applied when label prop is provided</li>\n<li>Verify background slot content is rendered</li>\n<li>Verify foreground step content is rendered</li>\n<li>Verify index updates as steps scroll into view</li>\n<li>Verify progress updates as the user scrolls</li>\n<li>Verify <code>aria-live=\"polite\"</code> is on the background region</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Design background visuals that transition meaningfully between steps. Ensure foreground text has sufficient contrast against the background at every step. Consider reduced-motion preferences for animated backgrounds.</li>\n<li><strong>Developers</strong>: Always provide a descriptive <code>label</code> prop for screen reader landmark navigation. Ensure background content updates are communicated via <code>aria-live</code>. Test with keyboard-only and screen reader navigation.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Uses <code>&lt;div&gt;</code> element with class <code>scroller</code></li>\n<li>Background content sticks in viewport while foreground steps scroll over it</li>\n<li>Current step index drives background content changes</li>\n<li>Builds on ScrollerBase primitive internally</li>\n<li>Background uses position: sticky; foreground overlays with pointer-events: none on non-interactive areas</li>\n<li>Steps can contain any content (text, images, charts)</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>scroller-base</code> — see components.tsv</li>\n<li><code>scroller-video</code> — see components.tsv</li>\n<li><code>horizontal-scroller</code> — see components.tsv</li>\n<li><code>carousel</code> — a slideshow for cycling through content items</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>Reuters Graphics Scroller</li>\n<li>Scrollytelling best practices</li>\n<li>ScrollerBase component: ../scroller-base/index.md</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"scroller\" role=\"group\" aria-label=\"a scrollytelling container with step-based foreground and background composition\">Scroller</div>";
  const svelteSource: string = "// In your Svelte component:\nimport Scroller from \"lily-design-system-svelte-headless/components/Scroller/Scroller.svelte\";\n\n<Scroller>\n  <!-- content -->\n</Scroller>\n";
  const usageCode: string = "<Scroller\n  label=\"Climate change data story\"\n  bind:index\n>\n  <div slot=\"background\">\n    <!-- Changes based on index -->\n    <img\n      src=\"chart-{index}.png\"\n      alt=\"Chart showing step {index}\"\n    />\n  </div>\n  <div class=\"step\">\n    <p>In 2020, temperatures rose significantly.</p>\n  </div>\n  <div class=\"step\">\n    <p>By 2025, the trend accelerated.</p>\n  </div>\n</Scroller>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Scroller — Lily Design System</title>
  <meta name="description" content="A scrollytelling container with step-based foreground and background composition. The background content sticks in the viewport while foreground steps scroll over it, with the current step index dr..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/scroller/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: scroller</li>
      <li>PascalCase: Scroller</li>
      <li>Description: a scrollytelling container with step-based foreground and background composition</li>
      <li>Purpose: Tells a story in steps, changing a background as the reader scrolls.</li>
      <li>Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .scroller</li>
      <li>Interactive: yes</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="group"</code> with <code>aria-label</code> on container, because a plain <code>&lt;div&gt;</code> cannot be named</li>
      <li><code>aria-live="polite"</code> on background for screen reader updates</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>Standard scroll behavior</li>
      <li>Tab navigates focusable content within steps</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>live</code>: <code>"polite"</code> | <code>"assertive"</code> | <code>"off"</code> (default: <code>"polite"</code>) -- the live region's <code>aria-live</code>: <code>"assertive"</code> interrupts the screen reader, for a message the user must hear at once; <code>"off"</code> announces nothing</li>
      <li><code>atomic</code>: boolean (optional) -- the live region's <code>aria-atomic</code>: <code>true</code> reads the whole region when it changes, <code>false</code> only the part that changed; left out by default</li>
      <li><code>children</code>: slot (required) -- foreground step content</li>
      <li><code>background</code>: slot (required) -- sticky background content that changes with steps</li>
      <li><code>offset</code>: number (default: 0.5) -- viewport offset where step triggers</li>
      <li><code>index</code>: number (bindable, default: 0) -- current active step index</li>
      <li><code>progress</code>: number (bindable, default: 0) -- overall scroll progress (0-1)</li>
      <li><code>label</code>: string (optional) -- accessible label for the scroller region</li>
      <li><code>...restProps</code>: Any additional HTML attributes</li>
    </ul>
</section>
<!-- END generated: canonical contract -->
