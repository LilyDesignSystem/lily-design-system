<script lang="ts">
  const intro: string = "<h1>Progress Circle</h1>\n\n<p>A progress circle indicates completion status using a <code>&lt;div&gt;</code> with ARIA Progress semantics. Unlike a linear progress bar, the progress circle is intended to convey progress in a radial layout, commonly used for loading indicators, completion percentages, and dashboard widgets. The component is headless, so consumers provide their own CSS to create the circular visual representation using the ARIA value attributes.</p>\n\n";
  const usage: string = "<h2>Usage</h2>\n\n<p>Dashboard widget showing project completion:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ProgressCircle label=\"Project completion\" value={75} max={100}&gt;\n  &lt;span&gt;75%&lt;/span&gt;\n&lt;/ProgressCircle&gt;</code></pre>\n\n<p>Profile completion indicator:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ProgressCircle label=\"Profile completion\" value={4} min={0} max={6}&gt;\n  &lt;span&gt;4 of 6&lt;/span&gt;\n&lt;/ProgressCircle&gt;</code></pre>\n\n<p>File upload card with circular indicator:</p>\n\n<pre tabindex=\"0\"><code class=\"language-html\">&lt;ProgressCircle label=\"Uploading document\" value={42}&gt;\n  &lt;span&gt;42%&lt;/span&gt;\n&lt;/ProgressCircle&gt;</code></pre>\n\n";
  const rest: string = "<h2>Props</h2>\n\n<ul>\n<li><code>label</code>: string (required) -- accessible name for the progress indicator via <code>aria-label</code></li>\n<li><code>value</code>: number (default: <code>0</code>) -- current progress value</li>\n<li><code>min</code>: number (default: <code>0</code>) -- minimum value of the progress range</li>\n<li><code>max</code>: number (default: <code>100</code>) -- maximum value of the progress range</li>\n<li><code>children</code>: slot (default: <code>undefined</code>) -- optional content rendered inside (e.g., percentage text)</li>\n<li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code></li>\n</ul>\n\n<h2>Keyboard Interactions</h2>\n\n<p>None -- this component is a passive, read-only display.</p>\n\n<h2>ARIA</h2>\n\n<ul>\n<li><code>role=\"Progress\"</code> -- identifies the element as a progress indicator</li>\n<li><code>aria-label=\"...\"</code> -- provides an accessible name for the progress indicator</li>\n<li><code>aria-valuenow</code> -- the current progress value</li>\n<li><code>aria-valuemin</code> -- the minimum value of the progress range</li>\n<li><code>aria-valuemax</code> -- the maximum value of the progress range</li>\n</ul>\n\n<h2>When to Use</h2>\n\n<ul>\n<li>Use ProgressCircle for compact progress displays in dashboards and widget cards where a radial indicator fits the layout.</li>\n<li>Use ProgressCircle when you want to show a percentage value inside the indicator via the children slot.</li>\n<li>Use ProgressCircle for upload or processing progress in space-constrained areas such as file cards or notification badges.</li>\n<li>Use ProgressCircle for profile completion indicators or skill ratings in user interfaces.</li>\n</ul>\n\n<h2>When Not to Use</h2>\n\n<ul>\n<li>Do not use ProgressCircle for indeterminate loading when no percentage is available -- use ProgressSpinner instead.</li>\n<li>Do not use ProgressCircle for standard linear progress bars such as form wizards or file downloads -- use Progress instead.</li>\n<li>Do not use ProgressCircle for static scalar measurements like disk usage or battery level -- use Meter instead.</li>\n</ul>\n\n<h2>Headless</h2>\n\n<p>The ProgressCircle headless component provides a <code>&lt;div&gt;</code> with <code>role=\"progressbar\"</code> and full ARIA value attributes (<code>aria-valuenow</code>, <code>aria-valuemin</code>, <code>aria-valuemax</code>) plus <code>aria-label</code> for accessible naming. The consumer provides all visual styling, including the circular SVG or CSS rendering and any inner content.</p>\n\n<h2>Styles</h2>\n\n<p>The consumer provides all CSS styling. The component renders with a <code>.progress-circle</code> class for targeting. No default styles are included — this is a fully headless component.</p>\n\n<h2>Testing</h2>\n\n<ul>\n<li>Verify the component renders a <code>&lt;div&gt;</code> element with class <code>progress-circle</code></li>\n<li>Verify role=\"Progress\"` -- identifies the element as a progress indicator</li>\n<li>Verify aria-label=\"...\"` -- provides an accessible name for the progress indicator</li>\n<li>Verify pass-through attributes are applied</li>\n</ul>\n\n<h2>Advice</h2>\n\n<ul>\n<li><strong>Designers</strong>: Use a ring or arc visual with clear fill to indicate progress, and display the percentage value in the center of the circle for quick readability.</li>\n<li><strong>Developers</strong>: Use the ARIA value attributes to drive your CSS or SVG arc calculations, keeping the visual and semantic states synchronized.</li>\n</ul>\n\n<h2>Implementation Notes</h2>\n\n<ul>\n<li>Renders a <code>&lt;div&gt;</code> with <code>role=\"Progress\"</code> and full ARIA value attributes</li>\n<li>Provides <code>aria-valuenow</code>, <code>aria-valuemin</code>, and <code>aria-valuemax</code> to communicate progress to screen readers</li>\n<li>Accepts an optional <code>children</code> slot for content inside the circle (e.g., percentage text)</li>\n<li>Uses <code>aria-label</code> for accessible naming</li>\n<li>Spreads <code>restProps</code> for consumer customization</li>\n</ul>\n\n<h2>Related components</h2>\n\n<ul>\n<li><code>progress</code> — a horizontal progress bar showing completion</li>\n<li><code>progress-spinner</code> — an indeterminate spinning progress indicator</li>\n<li><code>loading</code> — a loading indicator, such as text, or image, or animation</li>\n</ul>\n\n<h2>References</h2>\n\n<ul>\n<li>WAI-ARIA Meter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/meter/</li>\n<li>MDN <code>role=\"Progress\"</code>: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/Progress_role</li>\n</ul>";
  // BEGIN auto-generated component example consts
  const demoHtml: string = "<div class=\"progress-circle\" role=\"progressbar\" aria-valuenow=\"75\" aria-valuemin=\"0\" aria-valuemax=\"100\" aria-label=\"75%\">75%</div>";
  const svelteSource: string = "// In your Svelte component:\nimport ProgressCircle from \"lily-design-system-svelte-headless/components/ProgressCircle/ProgressCircle.svelte\";\n\n<ProgressCircle>\n  <!-- content -->\n</ProgressCircle>\n";
  const usageCode: string = "<script lang=\"ts\">\n  import ProgressCircle from \"./ProgressCircle.svelte\";\n<\/script>\n\n<ProgressCircle\n  label=\"Upload\"\n  value={75}\n>\n  <span>75%</span>\n</ProgressCircle>\n";
  const variants: { title: string; html: string }[] = [];
  // END auto-generated component example consts
</script>

<svelte:head>
  <title>Progress Circle — Lily Design System</title>
  <meta name="description" content="A progress circle indicates completion status using a &lt;div&gt; with ARIA Progress semantics. Unlike a linear progress bar, the progress circle is intended to convey progress in a radial layout, common..." />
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
    <a href="https://github.com/LilyDesignSystem/lily-design-system/blob/main/components/progress-circle/AGENTS.md">canonical metadata</a>
    — the machine-checked source the implementations are held to.
  </p>
    <h3>Metadata</h3>
    <ul>
      <li>Component: progress-circle</li>
      <li>PascalCase: ProgressCircle</li>
      <li>Description: a circular progress indicator</li>
      <li>Purpose: Shows how far a task has got, as a ring.</li>
      <li>Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks</li>
      <li>HTML tag: &lt;div&gt;</li>
      <li>CSS class: .progress-circle</li>
      <li>Interactive: no</li>
    </ul>
    <h3>ARIA</h3>
    <ul>
      <li><code>role="progressbar"</code> -- identifies the element as a progress indicator</li>
      <li><code>aria-label="..."</code> -- provides an accessible name for the progress indicator</li>
      <li><code>aria-valuenow</code> -- the current progress value</li>
      <li><code>aria-valuemin</code> -- the minimum value of the progress range</li>
      <li><code>aria-valuemax</code> -- the maximum value of the progress range</li>
    </ul>
    <h3>Keyboard</h3>
    <ul>
      <li>No keyboard interactions — this is a passive element</li>
    </ul>
    <h3>Props</h3>
    <ul>
      <li><code>label</code>: string (required) -- accessible name for the progress indicator via <code>aria-label</code></li>
      <li><code>value</code>: number (default: <code>0</code>) -- current progress value</li>
      <li><code>min</code>: number (default: <code>0</code>) -- minimum value of the progress range</li>
      <li><code>max</code>: number (default: <code>100</code>) -- maximum value of the progress range</li>
      <li><code>children</code>: slot (default: <code>undefined</code>) -- optional content rendered inside (e.g., percentage text)</li>
      <li><code>...restProps</code>: unknown -- additional attributes spread onto the <code>&lt;div&gt;</code></li>
    </ul>
</section>
<!-- END generated: canonical contract -->
